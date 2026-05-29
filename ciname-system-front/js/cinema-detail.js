// 获取URL参数
function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

// 加载影城基本信息
function loadCinemaDetail() {
  const cinemaId = getQueryParam('id');
  const cinemaName = getQueryParam('name');
  
  if (!cinemaId) {
    $('#cinema-detail').html('<div class="error">影城ID不存在</div>');
    return;
  }
  
  $.ajax({
    url: `http://localhost:8080/api/cinemas`,
    method: 'GET',
    success: function(cinemas) {
      const cinema = cinemas.find(c => c.id == cinemaId);
      if (!cinema) {
        $('#cinema-detail').html('<div class="error">影城信息不存在</div>');
        return;
      }
      
      // 解析服务信息
      let services = [];
      if (cinema.service) {
        services = cinema.service.split(',').map(s => s.trim());
      }
      
      const html = `
        <div class="cinema-header">
          <h1 class="cinema-title">${cinema.name || cinemaName || '未知影城'}</h1>
          <div class="cinema-info-grid">
            <div class="info-item">
              <span class="info-label">电话：</span>
              <span class="info-value">${cinema.phone || '暂无'}</span>
            </div>
          </div>
          <div class="cinema-services">
            <div class="services-title">服务设施</div>
            <div class="service-tags">
              ${services.length > 0 ? 
                services.map(service => `<span class="service-tag">${service}</span>`).join('') : 
                '<span class="service-tag">基础服务</span>'
              }
            </div>
          </div>
        </div>
      `;
      
      $('#cinema-detail').html(html);
    },
    error: function() {
      $('#cinema-detail').html('<div class="error">加载影城信息失败，请检查网络连接</div>');
    }
  });
}

// 加载影城正在播放的电影
function loadCinemaMovies() {
  const cinemaName = getQueryParam('name');
  
  if (!cinemaName) {
    $('#movies-list').html('<div class="error">影城名称不存在</div>');
    return;
  }
  
  $.ajax({
    url: `http://localhost:8080/api/cinema/${encodeURIComponent(cinemaName)}/movies`,
    method: 'GET',
    success: function(movies) {
      if (!movies || movies.length === 0) {
        $('#movies-list').html('<div class="error">该影城暂无正在播放的电影</div>');
        return;
      }
      
      let html = '<div class="movies-grid">';
      movies.forEach(movie => {
        html += `
          <div class="movie-card" data-movie-id="${movie.id}">
            <img class="movie-poster" src="img/${movie.image || 'default-movie.jpg'}" alt="${movie.name}" onerror="this.src='img/default-movie.jpg'">
            <div class="movie-title">${movie.name}</div>
            <div class="movie-score">评分：${movie.score || '暂无'}</div>
            <div class="movie-info">导演：${movie.director || '暂无'}</div>
            <div class="movie-info">主演：${movie.actors || '暂无'}</div>
            <div class="movie-info">时长：${movie.duration ? movie.duration + '分钟' : '暂无'}</div>
            <button class="buy-btn" onclick="window.location.href='movie-detail.html?id=${movie.id}'">查看详情</button>
          </div>
        `;
      });
      html += '</div>';
      
      $('#movies-list').html(html);
    },
    error: function() {
      $('#movies-list').html('<div class="error">加载电影信息失败，请检查网络连接</div>');
    }
  });
}

// 页面加载完成后执行
$(document).ready(function() {
  // 加载影城基本信息
  loadCinemaDetail();
  
  // 加载影城正在播放的电影
  loadCinemaMovies();
  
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