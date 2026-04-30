# 抖音使用追踪器

一个帮助你了解自己抖音使用习惯的工具。

## 功能特点

- 🚀 自动追踪你在抖音网页版的观看时间
- 📊 直观的数据可视化分析
- 📈 每日/每周趋势图表
- 🕐 观看时段分布分析
- 💾 本地存储，保护隐私

## 项目结构

```
douyin-tracker/
├── douyin-tracker-extension/   # Chrome扩展
│   ├── manifest.json          # 扩展配置
│   ├── background.js          # 后台服务脚本
│   ├── content.js             # 内容脚本
│   ├── popup.html/js          # 弹出窗口
│   └── icons/                 # 图标文件
├── backend/                   # Python后端
│   ├── app.py                 # Flask应用
│   └── requirements.txt       # 依赖
└── dashboard/                 # 前端仪表板
    └── index.html             # 仪表板页面
```

## 快速开始

### 1. 安装后端

```bash
cd backend
pip install -r requirements.txt
python app.py
```

后端启动后访问: http://localhost:5000

### 2. 安装Chrome扩展

1. 打开Chrome，访问 `chrome://extensions/`
2. 开启右上角的「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择 `douyin-tracker-extension` 文件夹
5. 扩展图标会出现在Chrome工具栏

### 3. 开始使用

1. 打开抖音网页版 (www.douyin.com)
2. 正常浏览视频
3. 点击扩展图标查看统计数据
4. 访问 http://localhost:5000 查看详细分析

## 技术栈

- **Chrome Extension**: Manifest V3
- **后端**: Flask + SQLAlchemy + SQLite
- **数据分析**: Pandas + Matplotlib
- **前端**: HTML5 + Chart.js

## 隐私说明

所有数据都存储在本地，不会上传到任何服务器。

## 许可证

MIT License
