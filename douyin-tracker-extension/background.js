// 后台服务脚本 - 追踪抖音标签页
let douyinTabId = null;
let startTime = null;
let isTracking = false;

// 监听标签页激活
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  if (tab.url && tab.url.includes('douyin.com')) {
    if (!isTracking) {
      startTracking(activeInfo.tabId);
    }
  } else if (douyinTabId === activeInfo.tabId) {
    stopTracking();
  }
});

// 监听标签页更新
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    if (tab.url.includes('douyin.com')) {
      if (!isTracking) {
        startTracking(tabId);
      }
    }
  }
});

// 开始追踪
function startTracking(tabId) {
  douyinTabId = tabId;
  startTime = Date.now();
  isTracking = true;
  updateBadge('追踪中');
}

// 停止追踪
function stopTracking() {
  if (isTracking && douyinTabId && startTime) {
    const duration = Math.floor((Date.now() - startTime) / 1000);
    
    // 保存数据到本地存储
    chrome.storage.local.get(['watchRecords'], (result) => {
      const records = result.watchRecords || [];
      records.push({
        duration: duration,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString('zh-CN')
      });
      
      // 只保留最近1000条记录
      if (records.length > 1000) {
        records.splice(0, records.length - 1000);
      }
      
      chrome.storage.local.set({ watchRecords: records });
    });
  }
  
  douyinTabId = null;
  startTime = null;
  isTracking = false;
  updateBadge('');
}

// 更新扩展图标badge
function updateBadge(text) {
  if (text) {
    chrome.action.setBadgeText({ text: '●' });
    chrome.action.setBadgeBackgroundColor({ color: '#ff4d4f' });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

// 定时保存（每30秒）
setInterval(() => {
  if (isTracking && douyinTabId && startTime) {
    stopTracking();
    // 重新开始追踪
    startTracking(douyinTabId);
  }
}, 30000);

// 标签页关闭时保存
chrome.tabs.onRemoved.addListener((tabId) => {
  if (tabId === douyinTabId) {
    stopTracking();
  }
});

// 监听来自 content script 的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const { action, data } = message;
  
  if (action === 'video_play') {
    console.log('视频开始播放:', data);
    // 可以在这里记录开始时间
  } 
  else if (action === 'video_pause') {
    console.log('视频暂停，记录观看:', data);
    // 保存视频观看记录
    chrome.storage.local.get(['watchRecords'], (result) => {
      const records = result.watchRecords || [];
      records.push({
        title: data.title || '未知标题',
        author: data.author || '未知作者',
        url: data.url,
        duration: data.watchDuration || 0,
        timestamp: data.timestamp || new Date().toISOString(),
        date: new Date().toLocaleDateString('zh-CN'),
        tags: data.tags || []
      });
      
      // 只保留最近1000条记录
      if (records.length > 1000) {
        records.splice(0, records.length - 1000);
      }
      
      chrome.storage.local.set({ watchRecords: records }, () => {
        console.log('已保存观看记录，当前共', records.length, '条');
      });
    });
  }
  
  sendResponse({ received: true });
  return true;
});
