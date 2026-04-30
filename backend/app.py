"""
抖音使用追踪器 - Flask后端API
提供数据存储、分析和可视化功能
"""
from flask import Flask, jsonify, request, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime, timedelta
import pandas as pd
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import io
import base64
import os

app = Flask(__name__)
CORS(app)

# 配置
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///douyin_tracker.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['DATA_DIR'] = 'data'
app.config['STATIC_DIR'] = 'static'

# 确保目录存在
os.makedirs(app.config['DATA_DIR'], exist_ok=True)
os.makedirs(app.config['STATIC_DIR'], exist_ok=True)

db = SQLAlchemy(app)

# 数据库模型
class WatchRecord(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    video_title = db.Column(db.String(500), nullable=True)
    author = db.Column(db.String(200), nullable=True)
    duration = db.Column(db.Integer, default=0)  # 秒
    watch_date = db.Column(db.String(20), nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'video_title': self.video_title,
            'author': self.author,
            'duration': self.duration,
            'watch_date': self.watch_date,
            'timestamp': self.timestamp.isoformat()
        }

# 初始化数据库
with app.app_context():
    db.create_all()

# ============ API 路由 ============

@app.route('/')
def index():
    """主页 - 返回仪表板"""
    return send_from_directory('../dashboard', 'index.html')

@app.route('/api/record', methods=['POST'])
def add_record():
    """添加观看记录"""
    data = request.json
    
    record = WatchRecord(
        video_title=data.get('title', ''),
        author=data.get('author', ''),
        duration=data.get('duration', 0),
        watch_date=data.get('date', datetime.now().strftime('%Y-%m-%d'))
    )
    
    db.session.add(record)
    db.session.commit()
    
    return jsonify({'success': True, 'id': record.id})

@app.route('/api/records', methods=['GET'])
def get_records():
    """获取所有记录"""
    days = request.args.get('days', 30, type=int)
    since_date = datetime.now() - timedelta(days=days)
    
    records = WatchRecord.query.filter(
        WatchRecord.timestamp >= since_date
    ).order_by(WatchRecord.timestamp.desc()).all()
    
    return jsonify([r.to_dict() for r in records])

@app.route('/api/analysis/daily', methods=['GET'])
def daily_analysis():
    """每日观看时长分析"""
    days = request.args.get('days', 7, type=int)
    since_date = datetime.now() - timedelta(days=days)
    
    records = WatchRecord.query.filter(
        WatchRecord.timestamp >= since_date
    ).all()
    
    # 转换为DataFrame进行分析
    df = pd.DataFrame([r.to_dict() for r in records])
    
    if df.empty:
        return jsonify({'labels': [], 'data': []})
    
    df['watch_date'] = pd.to_datetime(df['watch_date'])
    daily = df.groupby('watch_date')['duration'].sum().reset_index()
    daily = daily.sort_values('watch_date')
    
    return jsonify({
        'labels': [d.strftime('%m-%d') for d in daily['watch_date']],
        'data': [round(d / 60, 1) for d in daily['duration']]  # 转换为分钟
    })

@app.route('/api/analysis/hourly', methods=['GET'])
def hourly_analysis():
    """每小时观看分布"""
    records = WatchRecord.query.all()
    
    df = pd.DataFrame([r.to_dict() for r in records])
    
    if df.empty:
        return jsonify({'labels': [], 'data': []})
    
    df['hour'] = pd.to_datetime(df['timestamp']).dt.hour
    hourly = df.groupby('hour')['duration'].sum().reset_index()
    
    labels = [f'{i}:00' for i in range(24)]
    data = [0] * 24
    for _, row in hourly.iterrows():
        data[int(row['hour'])] = round(row['duration'] / 60, 1)
    
    return jsonify({'labels': labels, 'data': data})

@app.route('/api/analysis/summary', methods=['GET'])
def summary():
    """获取统计摘要"""
    today = datetime.now().strftime('%Y-%m-%d')
    week_ago = datetime.now() - timedelta(days=7)
    
    # 今日统计
    today_records = WatchRecord.query.filter_by(watch_date=today).all()
    today_total = sum(r.duration for r in today_records)
    
    # 本周统计
    week_records = WatchRecord.query.filter(
        WatchRecord.timestamp >= week_ago
    ).all()
    week_total = sum(r.duration for r in week_records)
    
    # 总视频数
    total_videos = WatchRecord.query.count()
    
    # 平均每日时长
    unique_days = db.session.query(
        db.func.count(db.func.distinct(WatchRecord.watch_date))
    ).scalar() or 1
    
    avg_daily = week_total / min(unique_days, 7)
    
    return jsonify({
        'today': {
            'duration': round(today_total / 60, 1),
            'videos': len(today_records)
        },
        'week': {
            'duration': round(week_total / 60, 1),
            'videos': len(week_records)
        },
        'total': {
            'videos': total_videos,
            'avgDaily': round(avg_daily / 60, 1)
        }
    })

@app.route('/api/chart/daily.png')
def daily_chart():
    """生成每日趋势图表"""
    days = 7
    since_date = datetime.now() - timedelta(days=days)
    
    records = WatchRecord.query.filter(
        WatchRecord.timestamp >= since_date
    ).all()
    
    df = pd.DataFrame([r.to_dict() for r in records])
    
    fig, ax = plt.subplots(figsize=(10, 5))
    
    if not df.empty:
        df['watch_date'] = pd.to_datetime(df['watch_date'])
        daily = df.groupby('watch_date')['duration'].sum().reset_index()
        daily = daily.sort_values('watch_date')
        
        hours = [d / 3600 for d in daily['duration']]
        ax.fill_between(range(len(hours)), hours, alpha=0.3, color='#667eea')
        ax.plot(range(len(hours)), hours, marker='o', linewidth=2, color='#667eea', markersize=8)
        ax.set_xticks(range(len(hours)))
        ax.set_xticklabels([d.strftime('%m-%d') for d in daily['watch_date']], rotation=45)
        ax.set_ylabel('观看时长 (小时)')
    else:
        ax.text(0.5, 0.5, '暂无数据', ha='center', va='center', fontsize=16)
        ax.set_xticks([])
    
    ax.set_title('每日观看时长趋势', fontsize=14, fontweight='bold')
    ax.grid(True, alpha=0.3)
    plt.tight_layout()
    
    img = io.BytesIO()
    plt.savefig(img, format='png', dpi=100, bbox_inches='tight')
    plt.close()
    img.seek(0)
    
    return send_file(img, mimetype='image/png')

@app.route('/api/chart/hourly.png')
def hourly_chart():
    """生成小时分布图表"""
    records = WatchRecord.query.all()
    
    df = pd.DataFrame([r.to_dict() for r in records])
    
    fig, ax = plt.subplots(figsize=(12, 5))
    
    if not df.empty:
        df['hour'] = pd.to_datetime(df['timestamp']).dt.hour
        hourly = df.groupby('hour')['duration'].sum().reset_index()
        
        data = [0] * 24
        for _, row in hourly.iterrows():
            data[int(row['hour'])] = row['duration'] / 60
        
        bars = ax.bar(range(24), data, color='#764ba2', alpha=0.7)
        ax.set_xticks(range(24))
        ax.set_xticklabels([f'{i}' for i in range(24)])
        ax.set_xlabel('小时')
        ax.set_ylabel('观看时长 (分钟)')
    else:
        ax.text(0.5, 0.5, '暂无数据', ha='center', va='center', fontsize=16)
    
    ax.set_title('每小时观看分布', fontsize=14, fontweight='bold')
    ax.grid(True, alpha=0.3, axis='y')
    plt.tight_layout()
    
    img = io.BytesIO()
    plt.savefig(img, format='png', dpi=100, bbox_inches='tight')
    plt.close()
    img.seek(0)
    
    return send_file(img, mimetype='image/png')

from flask import send_file

@app.route('/dashboard/<path:filename>')
def dashboard_static(filename):
    """仪表板静态文件"""
    return send_from_directory('../dashboard', filename)

if __name__ == '__main__':
    print('🚀 抖音使用追踪器后端已启动')
    print('📊 仪表板地址: http://localhost:5000')
    app.run(debug=True, port=5000)
