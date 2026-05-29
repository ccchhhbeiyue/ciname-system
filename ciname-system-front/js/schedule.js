const API_BASE_URL = "http://localhost:8080";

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
  var movieId = getQueryParam('movieId');
  var cinemaName = getQueryParam('cinemaName');
  var date = getQueryParam('date');
  if (!movieId || !cinemaName || !date) return;

  // 先获取电影详情，拿到电影名和图片
  $.get(API_BASE_URL + `/api/movie/${movieId}`, function(movieData) {
    var movieName = movieData.name || '';
    var movieImage = movieData.image ? (movieData.image.startsWith('http') ? movieData.image : 'img/' + movieData.image) : '';
    
    // 检查是否为即将上映的电影
    const now = new Date();
    const scheduleStart = movieData.schedule_start ? new Date(movieData.schedule_start) : null;
    const isComingSoon = scheduleStart && scheduleStart > now;
    
    // 再请求排片数据
    $.get(API_BASE_URL + `/api/movie/${movieId}/cinema/${cinemaName}/schedules?date=${date}`, function(schedules) {
      let html = '<div class="container" style="max-width:900px;margin:40px auto 0 auto;">';
      html += '<div class="section-title" style="margin-bottom:24px;">场次排片</div>';
      
      // 如果是即将上映的电影且没有排片，显示特殊提示
      if (isComingSoon && schedules.length === 0) {
        html += '<div style="text-align:center;padding:60px 0;color:#b7bfff;font-size:1.2em;">';
        html += '<div style="margin-bottom:20px;font-size:2em;">🎬</div>';
        html += '<div style="font-weight:bold;margin-bottom:10px;">暂无排片，尽情期待</div>';
        html += '<div style="color:#aaa;font-size:0.9em;">该电影即将上映，排片信息敬请关注</div>';
        html += '</div>';
      } else {
        html += '<table style="width:100%;background:rgba(30,20,60,0.97);border-radius:18px;box-shadow:0 8px 36px #6c63ff22,0 0 0 2px #6c63ff22;border:2px solid rgba(255,255,255,0.10);color:#e6eaff;font-size:1.08em;overflow:hidden;">';
        html += '<tr style="background:linear-gradient(90deg,#6c63ff22 0%,#b7bfff11 100%);color:#b7bfff;text-align:center;"'
          +'><th style="padding:18px 0;text-align:center;">放映时间</th>'
          +'<th style="text-align:center;">放映厅</th>'
          +'<th style="text-align:center;">售价（元）</th>'
          +'<th style="text-align:center;"></th>'
          +'</tr>';
        if(schedules.length===0){
          html += '<tr><td colspan="4" style="text-align:center;padding:40px 0;color:#aaa;">暂无排片信息</td></tr>';
        } else {
          schedules.forEach(function(s) {
            const params = new URLSearchParams({
              movieName: movieName,
              cinemaName: cinemaName || '',
              hallName: s.hall_name || '',
              startTime: s.start_time || '',
              endTime: s.end_time || '', // 新增：结束时间
              price: s.price || '',
              image: movieImage,
              movieId: movieId,
              hallId: s.hall_id,
              date: date,
              scheduleId: s.id // 新增：排片id
            }).toString();
            html += `<tr style="border-bottom:1px solid #3a1e6e;text-align:center;">
              <td style="padding:16px 0;text-align:center;vertical-align:middle;">
                <div style="font-size:1.18em;font-weight:bold;">${s.start_time}</div>
                <div style="color:#888;font-size:0.98em;">${s.end_time ? s.end_time + ' 散场' : ''}</div>
              </td>
              <td style="font-weight:bold;text-align:center;vertical-align:middle;">${s.hall_name || '--'}</td>
              <td style="color:#ffb400;font-weight:bold;text-align:center;vertical-align:middle;">￥${s.price || '--'}</td>
              <td style="text-align:center;vertical-align:middle;"><button class="buy-btn" onclick=\"window.location.href='seat.html?${params}'\" style="background:linear-gradient(90deg,#6c63ff 60%,#b7bfff 100%);color:#fff;border-radius:16px;border:none;font-size:1em;padding:6px 32px;box-shadow:0 2px 8px #6c63ff33;font-weight:bold;letter-spacing:1px;transition:background 0.2s,color 0.2s;">选座购票</button></td>
            </tr>`;
          });
        }
        html += '</table>';
      }
      html += '</div>';
      $('#schedule-table').html(html);
    });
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