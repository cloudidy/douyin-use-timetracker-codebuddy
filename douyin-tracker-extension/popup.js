// Popup 脚本 - 使用 addEventListener 绑定事件（Manifest V3 要求）

// 加载统计数据
function loadStats() {
  chrome.storage.local.get(['watchRecords'], (result) => {
    const records = result.watchRecords || [];
    const today = new Date().toLocaleDateString('zh-CN');
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    // 今日统计
    const todayRecords = records.filter(r => r.date === today);
    const todaySeconds = todayRecords.reduce((sum, r) => sum + (r.duration || 0), 0);
    document.getElementById('todayTime').textContent = formatTime(todaySeconds);
    
    // 本周统计
    const weekRecords = records.filter(r => {
      const recordDate = new Date(r.timestamp);
      return recordDate >= weekAgo;
    });
    const weekSeconds = weekRecords.reduce((sum, r) => sum + (r.duration || 0), 0);
    document.getElementById('weekTime').textContent = formatTime(weekSeconds);
    
    // 总视频数
    document.getElementById('totalVideos').textContent = records.length + '个';
  });
}

// 检查当前标签页状态
function checkCurrentTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (tab.url && tab.url.includes('douyin.com')) {
      document.getElementById('statusDot').classList.add('active');
      document.getElementById('statusText').textContent = '正在追踪...';
    }
  });
}

// 格式化时间显示
function formatTime(seconds) {
  if (seconds < 60) {
    return seconds + '秒';
  } else if (seconds < 3600) {
    return Math.floor(seconds / 60) + '分钟';
  } else {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return hours + '小时' + mins + '分钟';
  }
}

// 打开仪表板 - 使用 chrome.tabs.create
function openDashboard() {
  const dashboardUrl = chrome.runtime.getURL('dashboard.html');
  console.log('打开仪表板:', dashboardUrl); // 调试用
  chrome.tabs.create({ url: dashboardUrl }, (tab) => {
    if (chrome.runtime.lastError) {
      console.error('打开失败:', chrome.runtime.lastError);
      alert('打开失败: ' + chrome.runtime.lastError.message);
    }
  });
}

// 清除数据
function clearData() {
  if (confirm('确定要清除所有记录吗？')) {
    chrome.storage.local.set({ watchRecords: [] }, () => {
      loadStats();
      alert('数据已清除');
    });
  }
}

// 页面加载完成后绑定事件和初始化
document.addEventListener('DOMContentLoaded', () => {
  // 使用 addEventListener 绑定按钮事件（符合 Manifest V3 CSP）
  document.getElementById('openDashboardBtn').addEventListener('click', openDashboard);
  document.getElementById('clearDataBtn').addEventListener('click', clearData);
  
  // 初始化数据
  loadStats();
  checkCurrentTab();
  
  // 每5秒刷新一次统计
  setInterval(loadStats, 5000);
});
