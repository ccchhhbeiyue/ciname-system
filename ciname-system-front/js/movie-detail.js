const API_BASE_URL = "http://localhost:8080";

// 兼容所有浏览器的URL参数获取
function getQueryParam(name) {
  var search = window.location.search.substring(1);
  var params = search.split('&');
  for (var i = 0; i < params.length; i++) {
    var pair = params[i].split('=');
    if (decodeURIComponent(pair[0]) === name) {
      return decodeURIComponent(pair[1]);
    }
  }
  return null;
}

$(function() {
  var movieId = getQueryParam('id');
  if (!movieId) {
    console.error('未获取到电影ID');
    return;
  }
  
  console.log('电影ID:', movieId);

  // 只渲染图片、电影名称、分类和上映信息
  $.get(API_BASE_URL + '/api/movie/' + movieId, function(data) {
    console.log('电影详情数据:', data); // 调试用，查看后端返回内容
    var img = data.image || '';
    var name = data.name || '';
    var category = data.category || '';
    var premiere = data.premiereTime || '';
    var duration = data.duration || '';
    var infoArr = [];
    if (premiere) infoArr.push(premiere);
    if (duration) infoArr.push(duration + '分钟');
    var infoStr = infoArr.join(' / ');
    var html = '';
    html += '<div style="display:flex;align-items:center;gap:24px;padding:32px 40px 24px 40px;">';
    html += '<img src="img/' + img + '" alt="' + name + '" style="width:180px;height:260px;border-radius:16px;box-shadow:0 8px 28px #0005;background:#222;object-fit:cover;">';
    html += '<div style="color:#fff;">';
    html += '<div style="font-size:2em;font-weight:bold;">' + name + '</div>';
    html += '<div style="font-size:1.1em;margin-top:8px;color:#fff;">' + (category ? category : '') + '</div>';
    html += '<div style="font-size:1em;margin-top:8px;color:#fff;">' + infoStr + '</div>';
    html += '</div>';
    html += '</div>';
    $('#movie-header').html(html);
  }).fail(function(xhr, status, error) {
    console.error('获取电影详情失败:', error);
    $('#movie-header').html('<div style="color:#ff4d4f;text-align:center;padding:40px;">获取电影信息失败</div>');
  });

  // 筛选条：日期
  $.get(API_BASE_URL + '/api/movie/' + movieId + '/dates', function(dates) {
    console.log('日期数据:', dates); // 调试用
    if (!dates || dates.length === 0) {
      // 如果没有日期数据，显示提示
      $('#date-bar').html('<div style="color:#aaa;text-align:center;padding:20px;">暂无排片日期</div>');
      $('#cinema-list').html('<div style="color:#aaa;text-align:center;padding:48px 0;">该电影暂无排片信息</div>');
      return;
    }
    
    // 自动跳转到当天有排片的日期
    var today = new Date().toISOString().slice(0, 10);
    var urlDate = getQueryParam('date');
    var targetDate = urlDate && dates.includes(urlDate) ? urlDate : (dates.includes(today) ? today : dates[0]);
    var html = dates.map(function(d) {
      return '<div class="filter-item' + (d===targetDate?' active':'') + '" data-date="' + d + '">' + d + '</div>';
    }).join('');
    $('#date-bar').html(html);
    if (dates.length > 0) loadTheaters(targetDate);
    // 如果URL没有date参数，自动加上
    if (!urlDate && targetDate) {
      var params = new URLSearchParams(window.location.search);
      params.set('date', targetDate);
      window.history.replaceState({}, '', window.location.pathname + '?' + params.toString());
    }
  }).fail(function(xhr, status, error) {
    console.error('获取日期数据失败:', error);
    $('#date-bar').html('<div style="color:#ff4d4f;text-align:center;padding:20px;">获取排片日期失败</div>');
  });

  // 动态加载影厅类型
  function loadTheaters(date) {
    $.get(API_BASE_URL + '/api/movie/' + movieId + '/theaters?date=' + date, function(types) {
      types = types.filter(t => t && t.trim() !== ''); // 过滤空
      types = Array.from(new Set(types)); // 去重
      types.unshift('全部');
      var typeHtml = types.map(function(t, i) {
        return '<div class="filter-item' + (i===0?' active':'') + '" data-type="' + (t === '全部' ? '' : t) + '">' + t + '</div>';
      }).join('');
      $('#type-bar').html(typeHtml);
      // 默认加载全部类型的影院
      loadCinemas(date, null);
    });
  }

  // 日期点击事件
  $('#date-bar').on('click', '.filter-item', function() {
    $('.filter-item', '#date-bar').removeClass('active');
    $(this).addClass('active');
    var date = $(this).data('date');
    loadTheaters(date);
  });

  // 类型点击事件
  $('#type-bar').on('click', '.filter-item', function() {
    $('.filter-item', '#type-bar').removeClass('active');
    $(this).addClass('active');
    var date = getSelectedDate();
    var type = $(this).data('type');
    loadCinemas(date, type);
  });

  function getSelectedDate() {
    return $('#date-bar .filter-item.active').data('date');
  }

  // 加载影院列表，支持type参数
  function loadCinemas(date, type) {
    $('#cinema-list').empty(); // 切换日期或类型时先清空
    var url = API_BASE_URL + '/api/movie/' + movieId + '/cinemas?date=' + date;
    if (type) url += '&type=' + encodeURIComponent(type);
    $.get(url, function(cinemas) {
      var html = '';
      if (!cinemas || cinemas.length === 0) {
        html = '<div style="color:#aaa;text-align:center;padding:48px 0;">该日期暂无影院排片</div>';
      } else {
        cinemas.forEach(function(cinema) {
          html += '<div class="cinema-card" style="display:flex;gap:18px;align-items:flex-start;justify-content:space-between;">';
          html += '<div style="display:flex;gap:18px;align-items:flex-start;">';
          html += '<img src="img/' + (cinema.image || 'default-cinema.jpg') + '" alt="' + cinema.name + '" style="width:90px;height:90px;border-radius:12px;object-fit:cover;background:#222;">';
          html += '<div style="flex:1;min-width:300px;">';
          html += '<div style="display:flex;align-items:center;flex-wrap:nowrap;">';
          html += '<span class="cinema-title" style="font-size:1.2em;font-weight:bold;white-space:nowrap;">' + cinema.name + '</span>';
          html += '<span style="color:#b7bfff;font-size:0.98em;margin-left:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:350px;display:inline-block;vertical-align:middle;">服务：' + (cinema.service || '无') + '</span>';
          html += '</div>';
          html += '<div style="color:#fff;font-size:0.98em;margin-top:4px;">电话：' + (cinema.phone || '无') + '</div>';
          html += '</div>';
          html += '</div>';
          html += '<div style="display:flex;flex-direction:column;align-items:flex-end;justify-content:center;min-width:110px;">';
          html += '<div style="color:#ff4d4f;font-size:1.2em;font-weight:bold;margin-bottom:8px;">￥' + (cinema.base_price || '--') + '</div>';
          html += '<button class="buy-btn" style="margin:0;">选座购票</button>';
          html += '</div>';
          html += '</div>';
        });
      }
      $('#cinema-list').html(html);
    });
  }

  // 影院卡片选座购票按钮点击跳转到排片页
  $('#cinema-list').on('click', '.buy-btn', function() {
    var cinemaName = $(this).closest('.cinema-card').find('.cinema-title').text();
    var date = getSelectedDate();
    // 跳转到当天有排片的排片场次页
    window.location.href = `schedule.html?movieId=${movieId}&cinemaName=${encodeURIComponent(cinemaName)}&date=${date}`;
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