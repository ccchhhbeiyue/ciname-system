// 加载影院信息
function loadCinemas() {
  $.ajax({
    url: 'http://localhost:8080/api/cinemas',
    method: 'GET',
    success: function(cinemas) {
      if (!cinemas || cinemas.length === 0) {
        $('#cinema-list').html('<div class="error">暂无影院信息</div>');
        return;
      }
      
      let html = '<div class="cinema-grid">';
      cinemas.forEach(cinema => {
        // 解析服务信息
        let services = [];
        if (cinema.service) {
          services = cinema.service.split(',').map(s => s.trim());
        }
        
        html += `
          <div class="cinema-card" data-cinema-id="${cinema.id}" data-cinema-name="${cinema.name}" style="cursor: pointer;">
            <div class="cinema-name">${cinema.name || '未知影院'}</div>
            <div class="cinema-info">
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
      });
      html += '</div>';
      
      $('#cinema-list').html(html);
      
      // 添加影院卡片点击事件
      $('.cinema-card').on('click', function() {
        const cinemaId = $(this).data('cinema-id');
        const cinemaName = $(this).data('cinema-name');
        window.location.href = `cinema-detail.html?id=${cinemaId}&name=${encodeURIComponent(cinemaName)}`;
      });
    },
    error: function() {
      $('#cinema-list').html('<div class="error">加载影院信息失败，请检查网络连接</div>');
    }
  });
}

// 页面加载完成后执行
$(document).ready(function() {
  // 加载影院信息
  loadCinemas();
  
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