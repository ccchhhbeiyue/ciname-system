function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

// region 映射
function getRegionName(region) {
  switch (region) {
    case 0: case '0': return '中国大陆';
    case 1: case '1': return '中国香港';
    case 2: case '2': return '中国台湾';
    case 3: case '3': return '美国';
    case 4: case '4': return '欧洲';
    case 5: case '5': return '其他';
    default: return '';
  }
}

// 加载评论列表
function loadComments(movieId) {
  $.get('http://localhost:8080/api/movie/' + movieId + '/comments', function(list) {
    let html = '';
    if (!list || list.length === 0) {
      html = '<div style="color:#aaa;">暂无评论，快来抢沙发吧！</div>';
    } else {
      html = list.map(c => {
        const content = c.content || '';
        // 检测内容是否包含表情包
        const hasEmoji = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]/u.test(content);
        
        let contentStyle = 'margin-left:0;margin-top:4px;color:#e6eaff;';
        if (hasEmoji) {
          contentStyle = 'margin-left:0;margin-top:4px;color:#e6eaff;font-size:1.1em;';
        }
        
        return `
          <div class="comment-item" style="border-bottom:1px solid #23244a;padding:12px 0;">
            <div class="comment-user" style="display:flex;align-items:center;gap:12px;">
              <span class="comment-username" style="color:#b7bfff;font-weight:bold;">${c.user_name}</span>
              <span class="comment-time" style="color:#aaa;font-size:0.98em;margin-left:12px;">${c.create_time || ''}</span>
              ${hasEmoji ? '<span style="color:#ffb400;font-size:0.9em;">[混合]</span>' : ''}
            </div>
            <div class="comment-content" style="${contentStyle}">${content}</div>
          </div>
        `;
      }).join('');
    }
    $('#comment-list').html(html);
  });
}

// 提交评论
$(document).on('click', '#submit-comment', function() {
  const content = $('#comment-content').val().trim();
  if (!content) {
    alert('评论内容不能为空');
    return;
  }
  // 假设你有登录用户信息
  const userId = localStorage.getItem('userId');
  const userName = localStorage.getItem('loginUser');
  if (!userId || !userName) {
    alert('请先登录再发表评论！');
    return;
  }
  const movieId = getQueryParam('id');
  const movieName = $('#movie-title').text();

  $.ajax({
    url: 'http://localhost:8080/api/movie/comment/add',
    method: 'POST',
    contentType: 'application/json',
    data: JSON.stringify({
      movie_id: movieId,
      movie_name: movieName,
      user_id: userId,
      user_name: userName,
      content: content
    }),
    success: function(res) {
      $('#comment-content').val('');
      loadComments(movieId);
    }
  });
});

$(function() {
  const movieId = getQueryParam('id');
  if (!movieId) {
    alert('未指定电影ID');
    return;
  }
  $.get('http://localhost:8080/api/movie/' + movieId, function(data) {
    $('#movie-poster').attr('src', 'img/' + (data.image || data.img || ''));
    $('#movie-title').text(data.name || data.title || '');
    $('#movie-director').text(data.director || '');
    $('#movie-actors').text(data.actors || '');
    $('#movie-release').text(data.premiereTime || data.releaseDate || '');
    $('#movie-location').text(data.location || '');
    $('#movie-duration').text((data.duration ? data.duration + '分钟' : ''));
    $('#movie-boxoffice').text(data.box_office || data.boxOffice || '');
    $('#movie-region').text(getRegionName(data.region));
    $('#movie-description').text(data.description || '暂无简介');
    // 右侧预告片播放逻辑
    let trailerHtml = '';
    var fragment = data.fragment ? data.fragment.trim() : '';
    console.log('fragment:', fragment);
    if (fragment && /\.(mp4|avi|mov|webm)$/i.test(fragment)) {
      var videoUrl = 'http://localhost:8080/video/' + encodeURIComponent(fragment);
      trailerHtml = '<video src="' + videoUrl + '" controls style="width:100%;max-width:340px;border-radius:12px;box-shadow:0 4px 24px #6c63ff22;display:block;background:#000;"></video>';
    } else {
      trailerHtml = '<div style="color:#aaa;padding:24px 0;">暂无预告片</div>';
    }
    $('#movie-trailer').html(trailerHtml);
  });
  if (movieId) loadComments(movieId);
  
  // 表情包功能
  let selectedEmoji = '';
  
  // 表情包按钮点击事件
  $('#emoji-btn').on('click', function() {
    $('#emoji-panel').toggle();
    if ($('#emoji-panel').is(':visible')) {
      $(this).text('😊').css('background', '#e6a800');
    } else {
      $(this).text('😊').css('background', '#ffb400');
    }
  });
  
  // 表情选择事件
  $(document).on('click', '.emoji-item', function() {
    const emoji = $(this).data('emoji');
    const textarea = $('#comment-content');
    const cursorPos = textarea[0].selectionStart;
    const textBefore = textarea.val().substring(0, cursorPos);
    const textAfter = textarea.val().substring(cursorPos);
    
    // 在光标位置插入表情
    textarea.val(textBefore + emoji + textAfter);
    
    // 设置光标位置到表情后面
    const newCursorPos = cursorPos + emoji.length;
    textarea[0].setSelectionRange(newCursorPos, newCursorPos);
    
    // 隐藏表情面板
    $('#emoji-panel').hide();
    $('#emoji-btn').text('😊').css('background', '#ffb400');
    
    // 让文本框重新获得焦点
    textarea.focus();
  });
  
  // 点击其他地方关闭表情面板
  $(document).on('click', function(e) {
    if (!$(e.target).closest('#emoji-btn, #emoji-panel').length) {
      $('#emoji-panel').hide();
      $('#emoji-btn').text('😊').css('background', '#ffb400');
    }
  });
  
  // 购票按钮点击事件
  $('#buy-ticket-btn').on('click', function() {
    const movieId = getQueryParam('id');
    if (movieId) {
      // 跳转到电影详情购票页面
      window.location.href = `movie-detail.html?id=${movieId}`;
    } else {
      alert('电影信息加载失败，请刷新页面重试');
    }
  });
  
  // 导航栏用户状态处理
  const loginUser = localStorage.getItem('loginUser');
  const userType = localStorage.getItem('userType');
  
  if (loginUser) {
    $('#nav-mine').on('click', function(e) {
      e.preventDefault();
      if (userType === 'admin') {
        window.location.href = 'mine-admin.html';
      } else {
        window.location.href = 'mine-user.html';
      }
    });
  } else {
    $('#nav-mine').on('click', function(e) {
      e.preventDefault();
      window.location.href = 'login.html';
    });
  }
}); 