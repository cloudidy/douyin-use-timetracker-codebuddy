// 内容脚本 - 从抖音页面提取视频信息
(function() {
  let videoStartTime = null;
  let lastRecordedDuration = 0;
  let checkInterval = null;
  
  // 初始化监听
  function init() {
    // 等待页面加载完成后开始检测
    setTimeout(() => {
      startWatching();
    }, 2000);
  }
  
  // 开始监听视频
  function startWatching() {
    // 定期检查视频状态
    checkInterval = setInterval(checkVideoStatus, 1000);
    
    // 也监听页面上的点击事件（用户点击视频区域时开始计时）
    document.addEventListener('click', onPageClick, true);
  }
  
  // 点击事件处理
  function onPageClick(e) {
    // 检查是否点击了视频播放器区域
    const clickedElement = e.target;
    const isVideoArea = clickedElement.closest('[class*="video"]') || 
                        clickedElement.closest('[class*="player"]') ||
                        clickedElement.tagName === 'VIDEO';
    
    if (isVideoArea) {
      // 用户点击了视频区域，开始计时
      const video = document.querySelector('video');
      if (video && !video.paused) {
        if (!videoStartTime) {
          videoStartTime = Date.now();
          console.log('抖音追踪器: 开始计时', getVideoInfo(video));
        }
      }
    }
  }
  
  // 检查视频状态
  function checkVideoStatus() {
    const video = document.querySelector('video');
    if (!video) return;
    
    const isPlaying = !video.paused && video.readyState > 2;
    
    if (isPlaying && !videoStartTime) {
      // 开始播放
      videoStartTime = Date.now();
      console.log('抖音追踪器: 视频开始播放', getVideoInfo(video));
    } else if (!isPlaying && videoStartTime) {
      // 暂停播放，记录时间
      const duration = Math.floor((Date.now() - videoStartTime) / 1000);
      if (duration > 5 && duration !== lastRecordedDuration) {
        lastRecordedDuration = duration;
        console.log('抖音追踪器: 视频暂停，记录观看', duration, '秒');
        sendToBackground('video_pause', {
          ...getVideoInfo(video),
          watchDuration: duration
        });
      }
      videoStartTime = null;
    } else if (isPlaying && videoStartTime) {
      // 持续播放，每30秒保存一次
      const currentDuration = Math.floor((Date.now() - videoStartTime) / 1000);
      if (currentDuration > 30 && currentDuration - lastRecordedDuration >= 30) {
        lastRecordedDuration = currentDuration;
        console.log('抖音追踪器: 持续观看', currentDuration, '秒，保存记录');
        sendToBackground('video_pause', {
          ...getVideoInfo(video),
          watchDuration: currentDuration
        });
      }
    }
  }
  
  // 获取视频信息
  function getVideoInfo(videoElement) {
    const info = {
      url: window.location.href,
      timestamp: new Date().toISOString()
    };

    // 尝试从DOM中获取视频标题
    const titleSelectors = [
      '[data-e2e="video-detail-title"]',
      '.video-info-detail-title',
      'h1[data-title]',
      '[class*="title"]',
      'h1'
    ];

    for (const selector of titleSelectors) {
      const titleEl = document.querySelector(selector);
      if (titleEl && titleEl.textContent?.trim()) {
        info.title = titleEl.textContent.trim().substring(0, 100);
        break;
      }
    }
    if (!info.title) info.title = '未知标题';

    // 提取视频hashtag标签（多种策略）
    info.tags = extractTags();

    // 尝试获取作者名
    const authorSelectors = [
      '[data-e2e="video-detail-author-item"]',
      '[class*="author-name"]',
      '[class*="author"] a',
      'a[class*="author"]'
    ];

    for (const selector of authorSelectors) {
      const authorEl = document.querySelector(selector);
      if (authorEl && authorEl.textContent?.trim()) {
        info.author = authorEl.textContent.trim().substring(0, 50);
        break;
      }
    }
    if (!info.author) info.author = '未知作者';

    return info;
  }

  /* ====== 提取hashtag标签 ====== */
  function extractTags() {
    var tags = [];

    // 策略1: 从描述文本中正则提取 #xxx# 格式
    var descSelectors = [
      '[data-e2e="video-desc"]',
      '.video-info-detail-content',
      '[class*="desc"]',
      '[class*="content-text"]',
      '[class*="videoInfoText"]'
    ];
    for (var ds = 0; ds < descSelectors.length; ds++) {
      var descEl = document.querySelector(descSelectors[ds]);
      if (descEl && descEl.innerText) {
        var matches = descEl.innerText.match(/#[^#\s]{1,20}#/g);
        if (matches && matches.length > 0) {
          for (var m = 0; m < matches.length; m++) {
            var tag = matches[m].replace(/#/g, '').trim();
            if (tag && tags.indexOf(tag) === -1 && tag.length <= 15) {
              tags.push(tag);
            }
          }
          if (tags.length > 0) break;
        }
      }
    }

    // 策略2: 从可点击的标签元素提取
    if (tags.length === 0) {
      var tagElSelectors = [
        '[data-e2e="video-topic-tag"]',
        'a[href*="/topic/"]',
        '[class*="hashTag"]',
        '[class*="hashtag"]',
        '[class*="tag-link"]',
        'span[class*="tag"]'
      ];
      for (var ts = 0; ts < tagElSelectors.length; ts++) {
        var tagEls = document.querySelectorAll(tagElSelectors[ts]);
        for (var te = 0; te < tagEls.length; te++) {
          var tText = tagEls[te].textContent ? tagEls[te].textContent.replace(/#/g, '').trim() : '';
          if (tText && tags.indexOf(tText) === -1 && tText.length <= 15) {
            tags.push(tText);
          }
        }
        if (tags.length > 0) break;
      }
    }

    return tags.slice(0, 10); // 最多保留10个标签
  }
  
  // 发送消息给后台
  function sendToBackground(event, data) {
    chrome.runtime.sendMessage({
      action: event,
      data: data
    }, (response) => {
      if (response) {
        console.log('抖音追踪器: 后台已收到记录');
      }
    });
  }
  
  // 监听来自后台的消息
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'getVideoInfo') {
      sendResponse(getVideoInfo(document.querySelector('video')));
    }
    return true;
  });
  
  // 页面可见性变化处理（用户切换标签页时暂停计时）
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && videoStartTime) {
      const duration = Math.floor((Date.now() - videoStartTime) / 1000);
      if (duration > 5) {
        console.log('抖音追踪器: 页面隐藏，保存记录', duration, '秒');
        sendToBackground('video_pause', {
          ...getVideoInfo(document.querySelector('video')),
          watchDuration: duration
        });
      }
      videoStartTime = null;
    }
  });
  
  // 启动
  init();
  
  console.log('抖音使用追踪器 - 内容脚本已加载');
})();
