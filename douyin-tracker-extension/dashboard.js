/* 抖音仪表板 - 支持时间范围 + 饼状图(按UP主分类) + 视频内容分类 */

var currentRange = 'day';

// 颜色数组 - 用于饼状图
var PIE_COLORS = [
  '#ff6b6b', '#feca57', '#48dbfb', '#1dd1a1', '#5f27cd',
  '#ff9ff3', '#54a0ff', '#00d2d3', '#ff6348', '#c8d6e5',
  '#f368e0', '#ee5253', '#0abde3', '#10ac84', '#222f3e'
];

// 分类配置 - 每个分类有tags(抖音hashtag)和keywords(标题关键词)两套匹配
var CATEGORIES = [
  {
    name: '😂 搞笑',
    tags: ['搞笑','段子','沙雕','爆笑','喜剧','幽默','整活','笑点','反差',
           '搞笑视频','搞笑段子','今日份快乐','笑到头掉','人类早期驯服',
           '搞笑合集','搞笑配音','魔性','鬼畜','迷惑行为'],
    keywords: ['搞笑','段子','沙雕','整蛊','笑死','爆笑','喜剧','幽默','梗','吐槽','反差','翻车']
  },
  {
    name: '🍜 美食',
    tags: ['美食','美食分享','美食推荐','吃播','做饭','料理','烘焙',
           '探店','餐厅','火锅','烧烤','甜品','家常菜','零食测评',
           '夜宵','早餐','午餐','晚餐','减脂餐','自制','厨艺','食材',
           '今天吃什么','干饭人','吃货','美食博主','美食日记','一人食'],
    keywords: ['美食','做饭','料理','吃播','餐厅','探店','烘焙','甜点','火锅','烧烤','烹饪','食材','试吃','家常菜','干饭']
  },
  {
    name: '📱 科技',
    tags: ['科技','数码','手机','电脑','AI','人工智能','评测','开箱',
           '智能设备','APP','软件推荐','科技资讯','数码产品','新机发布',
           '手机评测','电脑组装','黑科技','编程','代码','开发者',
           'GPT','ChatGPT','AI绘画','大模型','芯片','电子产品'],
    keywords: ['科技','数码','手机','电脑','AI','评测','开箱','智能','软件','APP','教程','编程','黑科技','数码产品']
  },
  {
    name: '🎮 游戏',
    tags: ['游戏','电竞','手游','游戏攻略','游戏解说','游戏实况',
           '王者荣耀','和平精英','原神','英雄联盟','LOL','绝地求生',
           'PUBG','我的世界','Minecraft','蛋仔派对','金铲铲','永劫无间',
           '崩坏星穹铁道','鸣潮','CSGO','Dota2','Steam','任天堂','Switch',
           'PS5','主机游戏','排位','段位','上分','游戏日常','游戏集锦'],
    keywords: ['游戏','电竞','手游','通关','攻略','实况','解说','MOBA','FPS','RPG','联机','排位','段位','上分']
  },
  {
    name: '🎵 音乐',
    tags: ['音乐','歌曲','翻唱','演唱','乐器','MV','歌词','现场',
           '吉他','钢琴','古筝','架子鼓','DJ','混音','电子音乐',
           '音乐分享','音乐推荐','热门歌曲','华语音乐','欧美音乐',
           '日韩音乐','说唱','RAP','民谣','国风音乐','古风','二次元音乐',
           'K歌','唱歌','声乐','乐队','livehouse','音乐节','演唱会'],
    keywords: ['音乐','歌曲','翻唱','演奏','乐器','MV','歌词','DJ','混音','现场','演唱会','吉他','钢琴']
  },
  {
    name: '💃 舞蹈',
    tags: ['舞蹈','跳舞','编舞','街舞','拉丁','芭蕾','爵士','现代舞',
           '古典舞','民族舞','广场舞','Kpop','韩舞','随舞','翻跳',
           '舞蹈教学','舞蹈练习室','宅舞','女团舞','男团舞','手势舞',
           '扭胯舞','科目三','新疆舞','蒙古舞','中国舞','拉丁舞',
           'Breaking','Popping','Locking','Waacking','编舞师'],
    keywords: ['舞蹈','跳舞','编舞','街舞','拉丁','芭蕾','爵士','广场舞','Kpop','随舞','翻跳']
  },
  {
    name: '🐾 萌宠',
    tags: ['萌宠','宠物','猫','狗','猫咪','狗狗','动物','可爱',
           '猫猫','喵星人','汪星人','铲屎官','流浪猫','流浪狗','领养',
           '动物园','野生动物','治愈系动物','宠物日常','养猫经验',
           '养狗经验','猫粮','狗粮','宠物用品','仓鼠','兔子','鸟类',
           '鹦鹉','乌龟','金鱼','爬宠','异宠','宠物医院','宠物美容'],
    keywords: ['萌宠','猫','狗','动物','宠物','猫咪','汪星人','铲屎官','可爱动物','动物园','救助','领养']
  },
  {
    name: '🏋️ 健身',
    tags: ['健身','运动','减肥','瑜伽','跑步','增肌','训练','锻炼',
           '马甲线','腹肌','有氧','无氧','HIIT','力量训练','拉伸',
           '健身打卡','健身日常','健身房','居家健身','普拉提',
           '波比跳','深蹲','俯卧撑','引体向上','平板支撑',
           '晨跑','夜跑','马拉松','骑行','游泳','羽毛球','篮球','足球'],
    keywords: ['健身','运动','减肥','瑜伽','跑步','增肌','训练','锻炼','马甲线','腹肌','有氧','无氧','打卡']
  },
  {
    name: '📚 知识',
    tags: ['知识','科普','历史','地理','科学','法律','心理学','学习',
           '教育','高考','考研','读书','阅读','书单','纪录片',
           '冷知识','趣味科普','天文','物理','化学','生物','医学健康',
           '人文社科','哲学','经济学','政治学','社会学','语言学',
           '学习方法','记忆技巧','时间管理','效率提升','技能提升',
           '外语学习','英语口语','日语入门','编程学习','职场提升'],
    keywords: ['知识','科普','历史','地理','科学','法律','心理学','学习','教育','高考','考研','读书','冷知识']
  },
  {
    name: '🎬 娱乐',
    tags: ['影视','电影','电视剧','综艺','明星','偶像','追剧','追星',
           '影评','剧评','演员','导演','番剧','动漫','动画',
           '热播剧集',' Netflix ','HBO','国产剧','韩剧','美剧',
           '日剧','泰剧','台港剧','综艺片段','脱口秀','相声','小品',
           '选秀','偶像练习生','男团','女团','饭圈','周边','签名会'],
    keywords: ['影视','电影','电视剧','综艺','明星','八卦','娱乐新闻','追剧','影评','演员','导演','番剧','动漫']
  },
  {
    name: '🌈 生活',
    tags: ['生活','Vlog','日常','穿搭','美妆','护肤','旅行','旅游',
           '家居','装修','好物','种草','购物','开箱','测评',
           'OOTD','妆容教程','护肤心得','香水','口红','眼影','底妆',
           '情侣日常','独居生活','合租生活','租房','搬家','收纳',
           '周末去哪儿','拍照','摄影','vlog日常','记录生活',
           '情感','恋爱','相亲','结婚','婚礼','亲子','育儿','宝妈',
           '手工DIY','画画','书法','插花','园艺','多肉','绿植'],
    keywords: ['生活','Vlog','日常','穿搭','美妆','护肤','旅行','家居','装修','好物分享','种草','情感','育儿','手工']
  },
  {
    name: '💰 财经',
    tags: ['财经','股票','基金','投资','理财','赚钱','副业','创业',
           '商业','经济','房产','楼市','比特币','加密货币','币圈',
           'A股','港股','美股','基金定投','指数基金','ETF','银行理财',
           '保险','社保','公积金','税务','工资','涨薪','面试',
           '自由职业','自媒体运营','电商','直播带货','跨境电商',
           '搞钱','存钱','记账','消费降级','消费升级'],
    keywords: ['财经','股票','基金','投资','理财','赚钱','创业','副业','商业','经济','房产','比特币','币圈','搞钱','存钱','工资']
  },
  { name: '📦 其他', tags: [], keywords: [] }
];

// 分类颜色映射（固定，确保每次渲染一致）
var CAT_COLORS = {
  '😂 搞笑': '#ff6b6b',
  '🍜 美食': '#feca57',
  '📱 科技': '#48dbfb',
  '🎮 游戏': '#5f27cd',
  '🎵 音乐': '#ff9ff3',
  '💃 舞蹈': '#54a0ff',
  '🐾 萌宠': '#1dd1a1',
  '🏋️ 健身': '#00d2d3',
  '📚 知识': '#ff6348',
  '🎬 娱乐': '#c8d6e5',
  '🌈 生活': '#f368e0',
  '💰 财经': '#ee5253',
  '📦 其他': '#a4b0be'
};

document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('btnDay').addEventListener('click', function() { switchRange('day'); });
  document.getElementById('btnWeek').addEventListener('click', function() { switchRange('week'); });
  document.getElementById('btnMonth').addEventListener('click', function() { switchRange('month'); });
  loadAllData();
  setInterval(loadAllData, 10000);
});

function switchRange(range) {
  currentRange = range;
  document.querySelectorAll('.time-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.id === 'btn' + range.charAt(0).toUpperCase() + range.slice(1));
  });
  loadAllData();
}

function loadAllData() {
  chrome.storage.local.get(['watchRecords'], function(result) {
    if (!result) return;
    var records = result.watchRecords || [];
    var filtered = filterByRange(records, currentRange);
    updateStats(filtered);
    renderDailyChart(records, currentRange);
    renderPieChart(filtered);   // 饼状图：按作者分类
    renderCategoryChart(filtered);  // 分类饼图
    renderCategoryRank(filtered);   // 分类排行
    renderRecords(filtered);
  });
}

/* ====== 过滤数据 ====== */
function filterByRange(records, range) {
  var now = new Date(), start;
  if (range === 'day') start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  else if (range === 'week') { start = new Date(now); start.setDate(start.getDate() - 7); }
  else { start = new Date(now); start.setMonth(start.getMonth() - 1); }
  return records.filter(function(r) { return r.timestamp && new Date(r.timestamp) >= start; });
}

/* ====== 统计卡片 ====== */
function updateStats(records) {
  var totalSec = 0, i;
  for (i = 0; i < records.length; i++) totalSec += (records[i].duration || 0);

  var rangeLabel = currentRange === 'day' ? '今日总时长' : (currentRange === 'week' ? '本周总时长' : '本月总时长');
  document.getElementById('statDuration').textContent = fmtTime(totalSec);
  document.getElementById('statDurationLabel').textContent = rangeLabel;
  document.getElementById('statVideos').textContent = records.length + '条';

  // 去重统计UP主数
  var authors = {};
  for (i = 0; i < records.length; i++) {
    var a = records[i].author || '未知';
    authors[a] = true;
  }
  document.getElementById('statAuthors').textContent = Object.keys(authors).length + '个';

  // 平均每条时长
  var avg = records.length > 0 ? totalSec / records.length : 0;
  document.getElementById('statAvg').textContent = fmtTime(avg);
}

function fmtTime(s) {
  s = Math.max(s || 0, 0);
  s = Math.round(s); // 统一取整
  if (s < 60) return s + '秒';
  if (s < 3600) return Math.round(s / 60) + '分';
  return Math.floor(s / 3600) + '时' + Math.round((s % 3600) / 60) + '分';
}
function fmtDur(s) { return fmtTime(s); }

/* ====== 每日柱状图 ====== */
function renderDailyChart(records, range) {
  var container = document.getElementById('dailyChart');
  
  if (range === 'day') {
    // 今日：按小时显示
    container.parentElement.querySelector('h3').textContent = '📈 今日每小时观看';
    
    var todayStr = new Date().toLocaleDateString('zh-CN');
    var todayRecords = records.filter(function(r) { return r.date === todayStr; });
    
    // 按小时聚合 (6点-23点)
    var data = [];
    for (var h = 6; h <= 23; h++) {
      var sumSec = 0;
      for (var i = 0; i < todayRecords.length; i++) {
        if (!todayRecords[i].timestamp) continue;
        if (new Date(todayRecords[i].timestamp).getHours() === h) {
          sumSec += (todayRecords[i].duration || 0);
        }
      }
      data.push({ label: h + ':00', value: sumSec / 60 });
    }
    
  } else if (range === 'month') {
    // 本月：按周显示
    container.parentElement.querySelector('h3').textContent = '📈 每周观看趋势';
    
    var now = new Date();
    var weeks = Math.ceil(now.getDate() / 7);
    data = [];
    for (var w = 0; w < weeks; w++) {
      var weekStart = new Date(now.getFullYear(), now.getMonth(), w * 7 + 1);
      var weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      var sumSec2 = 0;
      for (var j = 0; j < records.length; j++) {
        if (!records[j].timestamp) continue;
        var rd = new Date(records[j].timestamp);
        if (rd >= weekStart && rd <= weekEnd) {
          sumSec2 += (records[j].duration || 0);
        }
      }
      data.push({ label: '第' + (w + 1) + '周', value: sumSec2 / 60 });
    }
    
  } else {
    // 本周：按天显示
    container.parentElement.querySelector('h3').textContent = '📈 本周每日趋势';
    
    data = [];
    for (var k = 6; k >= 0; k--) {
      var d = new Date(); d.setDate(d.getDate() - k);
      var ds = d.toLocaleDateString('zh-CN');
      var recs = records.filter(function(r) { return r.date === ds; });
      var sum3 = 0, m;
      for (m = 0; m < recs.length; m++) sum3 += (recs[m].duration || 0);
      data.push({ label: (d.getMonth()+1)+'/'+d.getDate(), value: sum3/60 });
    }
  }

  var maxV = 1;
  for (i = 0; i < data.length; i++) { if (data[i].value > maxV) maxV = data[i].value; }
  
  var bw;
  if (range === 'day') bw = 26;       // 小时多，窄一点
  else if (range === 'month') bw = 50;
  else bw = 32;

  var html = '';
  for (i = 0; i < data.length; i++) {
    var h = data[i].value > 0 ? ((data[i].value / maxV) * 150) : 2;
    if (h < 2) h = 2;
    html += '<div class="bar-item" style="width:'+(bw+16)+'px;">'+
      '<div class="bar" style="height:'+h+'px;width:'+bw+'px;">'+
      (data[i].value>0?'<span class="bar-value">'+Math.round(data[i].value)+'分</span>':'')+
      '</div><span class="bar-label">'+data[i].label+'</span></div>';
  }
  container.innerHTML = html;
}

/* ====== 饼状图 - 按UP主分类 ====== */
function renderPieChart(records) {
  var container = document.getElementById('pieContainer');

  // 按author聚合时长
  var authorMap = {}, i;
  for (i = 0; i < records.length; i++) {
    var name = records[i].author || '未知';
    if (!authorMap[name]) authorMap[name] = { name: name, seconds: 0, count: 0 };
    authorMap[name].seconds += (records[i].duration || 0);
    authorMap[name].count++;
  }

  var list = Object.values(authorMap).sort(function(a,b){ return b.seconds - a.seconds; });

  if (list.length === 0) {
    container.innerHTML = '<div style="color:#999;text-align:center;width:100%;font-size:13px;">暂无数据</div>';
    return;
  }

  var totalSec = 0;
  for (i = 0; i < list.length; i++) totalSec += list[i].seconds;

  // 取前6个，其余归入"其他"
  var top = list.slice(0, 6), otherSec = 0, otherCnt = 0;
  for (i = 6; i < list.length; i++) { otherSec += list[i].seconds; otherCnt += list[i].count; }
  if (otherSec > 0) top.push({ name: '其他 ('+(list.length-6)+'人)', seconds: otherSec, count: otherCnt });

  // 构建conic-gradient
  var gradient = [], currentDeg = 0;
  for (i = 0; i < top.length; i++) {
    var deg = (top[i].seconds / totalSec) * 360;
    var color = PIE_COLORS[i % PIE_COLORS.length];
    gradient.push(color + ' ' + currentDeg.toFixed(1) + 'deg');
    currentDeg += deg;
    gradient.push(color + ' ' + currentDeg.toFixed(1) + 'deg');
    top[i]._color = color;
    top[i]._pct = (top[i].seconds / totalSec * 100);
  }

  var pieHtml = '<div class="pie-chart" style="background: conic-gradient(' + gradient.join(',') + ');"></div>';
  var legendHtml = '';
  for (i = 0; i < top.length; i++) {
    legendHtml += '<div class="legend-item">'+
      '<span class="legend-dot" style="background:'+top[i]._color+';"></span>'+
      '<span class="legend-name" title="'+esc(top[i].name)+'">'+esc(top[i].name)+'</span>'+
      '<span class="legend-value">'+fmtTime(top[i].seconds)+
      '</span><span class="legend-pct">('+top[i]._pct.toFixed(1)+'%)</span>'+
      '</div>';
  }

  container.innerHTML = pieHtml + '<div class="pie-legend">' + legendHtml + '</div>';
}

/* ====== 分类引擎：tag优先 + 关键词兜底 ====== */
function categorize(title, tags) {
  // 第一优先级：用视频标签匹配（最准确）
  if (tags && tags.length > 0) {
    for (var i = 0; i < CATEGORIES.length - 1; i++) {
      var catTags = CATEGORIES[i].tags;
      for (var t = 0; t < tags.length; t++) {
        var tagLower = tags[t].toLowerCase();
        for (var ct = 0; ct < catTags.length; ct++) {
          // 标签包含关键词 或 关键词包含标签
          if (tagLower.indexOf(catTags[ct].toLowerCase()) !== -1 ||
              catTags[ct].toLowerCase().indexOf(tagLower) !== -1) {
            return CATEGORIES[i].name;
          }
        }
      }
    }
  }

  // 第二优先级：用标题关键词匹配（兜底）
  if (title) {
    var titleLower = title.toLowerCase();
    for (var j = 0; j < CATEGORIES.length - 1; j++) {
      var kws = CATEGORIES[j].keywords;
      for (var k = 0; k < kws.length; k++) {
        if (titleLower.indexOf(kws[k].toLowerCase()) !== -1) {
          return CATEGORIES[j].name;
        }
      }
    }
  }

  return '📦 其他';
}

/* ====== 内容分类饼图 ====== */
function renderCategoryChart(records) {
  var container = document.getElementById('categoryPieContainer');
  if (!container) return;

  var catMap = {}, i;
  for (i = 0; i < records.length; i++) {
    var cat = categorize(records[i].title || records[i].video_title || '', records[i].tags || []);
    if (!catMap[cat]) catMap[cat] = { name: cat, seconds: 0, count: 0 };
    catMap[cat].seconds += (records[i].duration || 0);
    catMap[cat].count++;
  }

  var list = Object.values(catMap).sort(function(a,b){ return b.seconds - a.seconds; });

  if (list.length === 0) {
    container.innerHTML = '<div style="color:#999;text-align:center;width:100%;font-size:13px;">暂无数据</div>';
    return;
  }

  var totalSec = 0;
  for (i = 0; i < list.length; i++) totalSec += list[i].seconds;

  // 构建conic-gradient
  var gradient = [], currentDeg = 0;
  for (i = 0; i < list.length; i++) {
    var deg = (list[i].seconds / totalSec) * 360;
    var color = CAT_COLORS[list[i].name] || PIE_COLORS[i % PIE_COLORS.length];
    gradient.push(color + ' ' + currentDeg.toFixed(1) + 'deg');
    currentDeg += deg;
    gradient.push(color + ' ' + currentDeg.toFixed(1) + 'deg');
    list[i]._color = color;
    list[i]._pct = (list[i].seconds / totalSec * 100);
  }

  var pieHtml = '<div class="pie-chart" style="background: conic-gradient(' + gradient.join(',') + ');"></div>';
  var legendHtml = '';
  for (i = 0; i < list.length; i++) {
    legendHtml += '<div class="legend-item">'+
      '<span class="legend-dot" style="background:'+list[i]._color+';"></span>'+
      '<span class="legend-name" title="'+esc(list[i].name)+'">'+esc(list[i].name)+'</span>'+
      '<span class="legend-value">'+fmtTime(list[i].seconds)+
      '</span><span class="legend-pct">('+list[i]._pct.toFixed(1)+'%)</span>'+
      '</div>';
  }

  container.innerHTML = pieHtml + '<div class="pie-legend">' + legendHtml + '</div>';
}

/* ====== 分类时长排行（横向条形图）===== */
function renderCategoryRank(records) {
  var container = document.getElementById('categoryRankChart');
  if (!container) return;

  var catMap = {}, i;
  for (i = 0; i < records.length; i++) {
    var cat = categorize(records[i].title || records[i].video_title || '', records[i].tags || []);
    if (!catMap[cat]) catMap[cat] = 0;
    catMap[cat] += (records[i].duration || 0);
  }

  var list = [];
  for (var k in catMap) {
    if (catMap.hasOwnProperty(k)) {
      list.push({ name: k, seconds: catMap[k], color: CAT_COLORS[k] || '#a4b0be' });
    }
  }

  list.sort(function(a,b){ return b.seconds - a.seconds; });

  if (list.length === 0) {
    container.innerHTML = '<div style="color:#999;text-align:center;width:100%;font-size:13px;">暂无数据</div>';
    return;
  }

  var maxSec = Math.max.apply(null, list.map(function(x){ return x.seconds; })) || 1;

  var html = '';
  for (i = 0; i < list.length; i++) {
    var pct = (list[i].seconds / maxSec * 100).toFixed(1);
    html += '<div class="rank-item">'+
      '<span class="rank-name">'+esc(list[i].name)+'</span>'+
      '<div class="rank-bar-wrap"><div class="rank-bar" style="width:'+pct+'%;background:'+list[i].color+';">'+
      '<span class="rank-bar-text">'+fmtTime(list[i].seconds)+'</span></div></div></div>';
  }

  container.innerHTML = html;
}

/* ====== 记录列表 ====== */
function renderRecords(records) {
  var listEl = document.getElementById('recordsList');
  if (!records.length) {
    listEl.innerHTML = '<div class="empty-state"><div class="icon">📭</div><p>该时段暂无记录</p></div>';
    return;
  }
  var arr = records.slice().reverse().slice(0, 40);
  var html = '', i;
  for (i = 0; i < arr.length; i++) {
    var t = esc(arr[i].title || arr[i].video_title || '未命名视频');
    var a = esc(arr[i].author || '');
    var d = arr[i].date || '';
    var cat = categorize(arr[i].title || arr[i].video_title || '', arr[i].tags || []);
    var catColor = CAT_COLORS[cat] || '#a4b0be';
    html += '<div class="record-item"><div class="record-info">'+
      '<span class="record-category" style="background:'+catColor+'22;color:'+catColor+';">'+esc(cat)+'</span>'+
      '<div style="min-width:0;">'+
      '<div class="record-title">'+t+'</div>'+
      '<div class="record-meta">'+(a?a+' · ':'')+d+'</div></div></div>'+
      '<div class="record-duration">'+fmtDur(arr[i].duration||0)+'</div></div>';
  }
  listEl.innerHTML = html;
}

function esc(t) { var d=document.createElement('div'); d.textContent=t||''; return d.innerHTML; }
