$(function(){
  const loginUser = localStorage.getItem('loginUser');
  const isAdmin = localStorage.getItem('isAdmin');
  if(!loginUser || isAdmin!=='1'){
    window.location.href = 'login.html';
    return;
  }
  // 头像下拉菜单逻辑
  $('.avatar-btn').on('click', function(e){
    $('#avatar-dropdown').toggle();
    e.stopPropagation();
  });
  $('#logout-link').on('click', function(){
    localStorage.removeItem('loginUser');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('token');
    window.location.href = 'index.html?logout=1';
  });
  $('#center-link').on('click', function(){
    $('#avatar-dropdown').hide();
  });
  $(document).on('click', function(){
    $('#avatar-dropdown').hide();
  });
  $('#avatar-dropdown').on('click', function(e){e.stopPropagation();});

  // 添加电影表单展开/收起
  $('#show-add-movie-btn').on('click', function(){
    $('#add-movie-card').slideToggle(180);
  });

  // 添加电影表单提交
  $('#add-movie-form').on('submit', function(e){
    e.preventDefault();
    const form = $(this)[0];
    // 只name必填，其余为空自动设为null
    function getVal(name) {
      const v = form[name].value;
      return v === undefined || v === null || v === '' ? null : v;
    }
    const data = {
      name: getVal('name'),
      category: getVal('category'),
      region: getVal('region'),
      duration: getVal('duration'),
      premiere_time: getVal('premiere_time'),
      director: getVal('director'),
      actors: getVal('actors'),
      description: getVal('description'),
      image: getVal('image'),
      fragment: getVal('fragment'),
      score: getVal('score'),
      schedule_start: getVal('schedule_start'),
      schedule_end: getVal('schedule_end'),
      box_office: getVal('box_office')
    };
    $.ajax({
      url: 'http://localhost:8080/api/movie/add',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify(data),
      success: function(res){
        if(res === 'success'){
          alert('添加成功！');
          $('#add-movie-form')[0].reset();
          $('#add-movie-form').slideUp(180);
        }else{
          alert('添加失败，请重试');
        }
      },
      error: function(){
        alert('添加失败，请检查网络');
      }
    });
  });

  // 左侧菜单切换，确保只有当前面板显示，其它全部隐藏
  $('#admin-menu-info').on('click', function(){
    $('.admin-menu-item').removeClass('active').css({color:'#6c63ff',background:'none',boxShadow:'none'});
    $(this).addClass('active').css({color:'#ff4d4f',background:'#fff',boxShadow:'0 2px 8px #ffb6c122'});
    $('.admin-info-panel').show();
    $('.add-movie-panel').hide();
    $('.add-schedule-panel').hide();
    $('.schedule-manage-panel').hide();
    $('.verify-panel').hide();
  });
  $('#admin-menu-addmovie').on('click', function(){
    $('.admin-menu-item').removeClass('active').css({color:'#6c63ff',background:'none',boxShadow:'none'});
    $(this).addClass('active').css({color:'#ff4d4f',background:'#fff',boxShadow:'0 2px 8px #ffb6c122'});
    $('.admin-info-panel').hide();
    $('.add-movie-panel').show();
    $('.add-schedule-panel').hide();
    $('.schedule-manage-panel').hide();
    $('.verify-panel').hide();
  });
  $('#admin-menu-addschedule').on('click', function(){
    $('.admin-menu-item').removeClass('active').css({color:'#6c63ff',background:'none',boxShadow:'none'});
    $(this).addClass('active').css({color:'#ff4d4f',background:'#fff',boxShadow:'0 2px 8px #ffb6c122'});
    $('.admin-info-panel').hide();
    $('.add-movie-panel').hide();
    $('.add-schedule-panel').show();
    $('.schedule-manage-panel').hide();
    $('.verify-panel').hide();
    loadScheduleOptions();
  });
  $('#admin-menu-schedulemanage').on('click', function(){
    $('.admin-menu-item').removeClass('active').css({color:'#6c63ff',background:'none',boxShadow:'none'});
    $(this).addClass('active').css({color:'#ff4d4f',background:'#fff',boxShadow:'0 2px 8px #ffb6c122'});
    $('.admin-info-panel').hide();
    $('.add-movie-panel').hide();
    $('.add-schedule-panel').hide();
    $('.schedule-manage-panel').show();
    $('.verify-panel').hide();
    loadManageCinemas();
  });
  $('#admin-menu-couple-seats').on('click', function(){
    $('.admin-menu-item').removeClass('active').css({color:'#6c63ff',background:'none',boxShadow:'none'});
    $(this).addClass('active').css({color:'#ff4d4f',background:'#fff',boxShadow:'0 2px 8px #ffb6c122'});
    $('.admin-info-panel').hide();
    $('.add-movie-panel').hide();
    $('.add-schedule-panel').hide();
    $('.schedule-manage-panel').hide();
    // 跳转到情侣座管理页面
    window.location.href = 'couple-seat-manager.html';
  });
  $('#admin-menu-verify').on('click', function(){
    $('.admin-menu-item').removeClass('active').css({color:'#6c63ff',background:'none',boxShadow:'none'});
    $(this).addClass('active').css({color:'#ff4d4f',background:'#fff',boxShadow:'0 2px 8px #ffb6c122'});
    $('.admin-info-panel').hide();
    $('.add-movie-panel').hide();
    $('.add-schedule-panel').hide();
    $('.schedule-manage-panel').hide();
    $('.verify-panel').show();
    // 每次进面板清空上一次的提示，否则会看到上一张票的验票结果
    $('#verify-result').text('');
  });

  // 添加电影图片上传逻辑
  $('#movie-poster-upload').on('change', function(){
    var file = this.files[0];
    if(!file) return;
    var movieName = $("input[name='name']").val().trim();
    if(!movieName){
      alert('请先填写电影名，再选择图片');
      $(this).val('');
      return;
    }
    var ext = file.name.split('.').pop();
    var filename = movieName + '.' + ext;
    var formData = new FormData();
    formData.append('file', file);
    formData.append('filename', filename);
    $.ajax({
      url: 'http://localhost:8080/api/admin/uploadPoster',
      type: 'POST',
      data: formData,
      processData: false,
      contentType: false,
      success: function(res){
        if(res === 'success'){
          $('#movie-image-input').val(filename);
          alert('图片上传成功！');
        }else{
          // 校验不过时后端抛 BusinessException，返回 {code,msg}，把具体原因告诉用户
          alert('图片上传失败！' + (res && res.msg ? res.msg : ''));
        }
      },
      error: function(xhr){
        alert('图片上传失败！HTTP ' + xhr.status);
      }
    });
  });

  // ====== 添加排片相关 ======
  let movieDurationMap = {};
  function loadScheduleOptions() {
    $.get('http://localhost:8080/api/all-movies', function(movies){
      // 只保留正在热映的电影
      const now = new Date();
      movies = movies.filter(m => {
        if (!m.schedule_start) return false;
        const start = new Date(m.schedule_start);
        const end = m.schedule_end ? new Date(m.schedule_end) : null;
        return start <= now && (!end || end > now);
      });
      $('#schedule-movie').html(movies.map(m => `<option value="${m.id}">${m.name}</option>`));
      // 记录电影时长
      movieDurationMap = {};
      movies.forEach(m => { movieDurationMap[m.id] = m.duration || 0; });
    });
    $.get('http://localhost:8080/api/all-cinemas', function(cinemas){
      $('#schedule-cinema').html(cinemas.map(c => `<option value="${c.name}">${c.name}</option>`));
      $('#schedule-cinema').trigger('change');
    });
  }
  $('#schedule-cinema').on('change', function(){
    var cinemaName = $(this).val();
    $.get('http://localhost:8080/api/halls-by-cinema', {cinemaName}, function(halls){
      $('#schedule-hall').html(halls.map(h => `<option value="${h.id}" data-name="${h.name}">${h.name}</option>`));
    });
  });
  // 自动计算结束时间
  function calcEndTime() {
    var movieId = $('#schedule-movie').val();
    var start = $('#schedule-start').val();
    var duration = movieDurationMap[movieId] || 0;
    if(start && duration) {
      var [h, m] = start.split(':').map(Number);
      var total = h * 60 + m + Number(duration);
      var endH = Math.floor(total / 60) % 24;
      var endM = total % 60;
      var endStr = (endH < 10 ? '0' : '') + endH + ':' + (endM < 10 ? '0' : '') + endM;
      $('#schedule-end').val(endStr);
    } else {
      $('#schedule-end').val('');
    }
  }
  $('#schedule-movie, #schedule-start').on('change input', calcEndTime);

  // ====== 添加排片表单提交 ======
  $('#add-schedule-form').on('submit', function(e){
    e.preventDefault();
    // 校验必填
    var movieId = $('#schedule-movie').val();
    var cinemaName = $('#schedule-cinema').val();
    var hallId = $('#schedule-hall').val();
    var hallName = $('#schedule-hall option:selected').data('name');
    var date = $('#schedule-date').val();
    var startTime = $('#schedule-start').val();
    var endTime = $('#schedule-end').val();
    var price = $('#schedule-price').val();
    var theater = $('#schedule-theater').val();
    if(!movieId || !cinemaName || !hallId || !hallName || !date || !startTime || !endTime || !price || !theater) {
      alert('请完整填写所有排片信息！');
      return;
    }
    // 结束时间自动计算校验
    if(endTime === '' || endTime === undefined) {
      alert('请先选择电影和开始时间，系统会自动计算结束时间！');
      return;
    }
    var data = {
      movie_id: movieId,
      cinema_name: cinemaName,
      hall_id: hallId,
      hall_name: hallName,
      date: date,
      start_time: startTime,
      end_time: endTime,
      price: price,
      movie_theater: theater,
      seat_data: ''
    };
    $.ajax({
      url: 'http://localhost:8080/api/schedule/add',
      type: 'POST',
      contentType: 'application/json',
      data: JSON.stringify(data),
      success: function(res){
        if(res === 'success'){
          alert('排片添加成功！');
          $('#add-schedule-form')[0].reset();
          $('#schedule-end').val('');
        }else if(res === 'conflict'){
          alert('该时间段该影厅已有排片，不能重复排片！');
          $('#schedule-start').focus();
        }else{
          alert('排片添加失败！' + res);
        }
      },
      error: function(){
        alert('排片添加失败，请检查网络！');
      }
    });
  });

  function loadAllSchedules() {
    $('#all-schedule-list').html('<div style="color:#888;text-align:center;padding:32px 0;">加载中...</div>');
    $.get('http://localhost:8080/api/all-schedules', function(data){
      if(!data || data.length === 0) {
        $('#all-schedule-list').html('<div style="color:#888;text-align:center;padding:32px 0;">暂无排片</div>');
        return;
      }
      // 按影厅分组
      const group = {};
      data.forEach(sch => {
        const key = sch.cinema_name + ' - ' + sch.hall_name;
        if(!group[key]) group[key] = [];
        group[key].push(sch);
      });
      let html = '';
      Object.keys(group).forEach(hall => {
        html += `<div style="margin-bottom:28px;background:#f7f7fa;padding:18px 24px 12px 24px;border-radius:12px;box-shadow:0 2px 8px #b7bfff22;">
          <div style="font-size:1.12em;font-weight:bold;color:#6c63ff;margin-bottom:10px;">${hall}</div>`;
        html += '<table style="width:100%;font-size:1em;color:#23234a;background:#fff;border-radius:8px;box-shadow:0 2px 8px #b7bfff11;overflow:hidden;">';
        html += '<tr style="background:#e6eaff;color:#6c63ff;text-align:center;"><th>电影</th><th>日期</th><th>时间</th><th>类型</th><th>票价</th></tr>';
        group[hall].forEach(sch => {
          html += `<tr style="text-align:center;"><td>${sch.movie_id}</td><td>${sch.date}</td><td>${sch.start_time} - ${sch.end_time}</td><td>${sch.movie_theater||''}</td><td>￥${sch.price}</td></tr>`;
        });
        html += '</table></div>';
      });
      $('#all-schedule-list').html(html);
    });
  }

  function loadManageCinemas() {
    $.get('http://localhost:8080/api/all-cinemas', function(data){
      $('#manage-cinema').html(data.map(c => `<option value="${c.name}">${c.name}</option>`));
      loadManageHalls();
    });
  }
  $('#manage-cinema').on('change', loadManageHalls);
  function loadManageHalls() {
    var cinemaName = $('#manage-cinema').val();
    $.get('http://localhost:8080/api/halls-by-cinema', {cinemaName}, function(data){
      $('#manage-hall').html(data.map(h => `<option value="${h.name}">${h.name}</option>`));
    });
  }
  // 查询按钮
  $('#manage-query-btn').on('click', function(){
    var cinemaName = $('#manage-cinema').val();
    var hallName = $('#manage-hall').val();
    var date = $('#manage-date').val();
    if(!cinemaName || !hallName || !date) {
      $('#manage-schedule-list').html('<div style="color:#888;text-align:center;padding:32px 0;">请选择影院、影厅和日期</div>');
      return;
    }
    $('#manage-schedule-list').html('<div style="color:#888;text-align:center;padding:32px 0;">加载中...</div>');
    $.get('http://localhost:8080/api/hall-schedules', {cinemaName, hallName, date}, function(data){
      if(!data || data.length === 0) {
        $('#manage-schedule-list').html('<div style="color:#888;text-align:center;padding:32px 0;">暂无排片</div>');
        return;
      }
      let html = '<table style="width:100%;font-size:1em;color:#23234a;background:#fff;border-radius:8px;box-shadow:0 2px 8px #b7bfff11;overflow:hidden;">';
      html += '<tr style="background:#e6eaff;color:#6c63ff;text-align:center;"><th>电影ID</th><th>开始时间</th><th>结束时间</th><th>类型</th><th>票价</th><th>操作</th></tr>';
      data.forEach(sch => {
        html += `<tr data-id="${sch.id}">
          <td>${sch.movie_id}</td>
          <td><input type="time" class="edit-start" value="${sch.start_time}" style="width:90px;"></td>
          <td><input type="time" class="edit-end" value="${sch.end_time}" style="width:90px;"></td>
          <td><input type="text" class="edit-type" value="${sch.movie_theater||''}" style="width:70px;"></td>
          <td><input type="number" class="edit-price" value="${sch.price}" style="width:70px;"></td>
          <td><button class="save-schedule-btn buy-btn" style="padding:4px 16px;font-size:0.98em;">保存</button></td>
        </tr>`;
      });
      html += '</table>';
      $('#manage-schedule-list').html(html);
    });
  });
  // 保存按钮
  $('#manage-schedule-list').on('click', '.save-schedule-btn', function(){
    var $tr = $(this).closest('tr');
    var id = $tr.data('id');
    var start_time = $tr.find('.edit-start').val();
    var end_time = $tr.find('.edit-end').val();
    var movie_theater = $tr.find('.edit-type').val();
    var price = $tr.find('.edit-price').val();
    $.ajax({
      url: 'http://localhost:8080/api/schedule/update',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({id, start_time, end_time, price, movie_theater}),
      success: function(res){
        if(res === 'success'){
          alert('修改成功！');
        }else{
          alert('修改失败：'+res);
        }
      },
      error: function(){
        alert('修改失败，网络错误');
      }
    });
  });

  // ====== 排片管理：自动根据电影时长计算结束时间 ======
  // 复用movieDurationMap，若无则初始化
  if(!window.movieDurationMap) window.movieDurationMap = {};
  function fetchAllMovieDurations(cb) {
    if(Object.keys(window.movieDurationMap).length > 0) { cb && cb(); return; }
    $.get('http://localhost:8080/api/all-movies', function(movies){
      window.movieDurationMap = {};
      movies.forEach(m => { window.movieDurationMap[m.id] = m.duration || 0; });
      cb && cb();
    });
  }
  // 监听排片管理表格的开始时间变化
  $('#manage-schedule-list').on('input change', '.edit-start', function(){
    var $tr = $(this).closest('tr');
    var movieId = $tr.find('td').eq(0).text();
    var start = $(this).val();
    fetchAllMovieDurations(function(){
      var duration = window.movieDurationMap[movieId] || 0;
      if(start && duration) {
        var [h, m] = start.split(':').map(Number);
        var total = h * 60 + m + Number(duration);
        var endH = Math.floor(total / 60) % 24;
        var endM = total % 60;
        var endStr = (endH < 10 ? '0' : '') + endH + ':' + (endM < 10 ? '0' : '') + endM;
        $tr.find('.edit-end').val(endStr);
      }
    });
  });

  // ====== 验票 ======
  // 原本长在用户中心（mine-user），但验票是影院方核销票券的动作：
  // 核销后 order_status 变 1，而退票的 SQL 是 WHERE order_status = 0，票就再也退不了。
  // 让任意用户能核销任意人的票 = 钱票两空，所以整块搬到管理员中心，
  // 由后端把 /api/order/verify 纳入 AdminInterceptor 保护。
  // jsQR 库由 mine-admin.html 的 <script> 同步引入，这里不再重复 $.getScript。
  let lastVerifyCode = '';
  $('#upload-qrcode').on('change', function(e){
    const file = e.target.files[0];
    if(!file) return;

    // 主备两个 CDN 都没拉到时，这里才报得出来（而不是静默弹个空结果）
    if (typeof window.jsQR === 'undefined') {
      $('#verify-result').css('color','#ff4d4f').text('二维码库加载失败，请刷新页面重试');
      return;
    }

    const reader = new FileReader();
    reader.onload = function(evt){
      const img = new Image();
      img.onload = function(){
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = window.jsQR(imageData.data, canvas.width, canvas.height);
          if(code && code.data){
            lastVerifyCode = code.data;
            $('#verify-result').css('color','#4caf50').text('二维码解析成功，请点击下方"验票"按钮');
          }else{
            lastVerifyCode = '';
            $('#verify-result').css('color','#ff4d4f').text('二维码识别失败，请上传正确的订单二维码');
          }
        } catch (error) {
          console.error('二维码解析错误:', error);
          lastVerifyCode = '';
          $('#verify-result').css('color','#ff4d4f').text('二维码解析出错，请检查图片格式');
        }
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  });
  $('#do-verify-btn').on('click', function(){
    if(!lastVerifyCode){
      $('#verify-result').css('color','#ff4d4f').text('请先上传并识别二维码');
      return;
    }
    $.ajax({
      url: 'http://localhost:8080/api/order/verify',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({verifyCode: lastVerifyCode}),
      success: function(res){
        // 这个接口有三种响应形状，且全部是 HTTP 200：
        //   {success:true}  验票成功（Controller 直接返 Map，不走 Result）
        //   {success:false} 码不对或已验过（verifyOrder 影响行数 0）
        //   {code:403,msg}  AdminInterceptor 拒绝——它不设 HTTP 状态码，所以走的是 success 回调
        // 原来只有前两个分支，搬到管理员页后 403 会变成常规分支，必须单独提示，
        // 否则普通用户看到的是"订单不存在或已验过票"，被引向完全错误的排查方向。
        if(res.success){
          $('#verify-result').css('color','#4caf50').text('验票成功，订单已出票！');
        }else if(res.code === 403){
          $('#verify-result').css('color','#ff4d4f').text('无验票权限，需要管理员账号');
        }else{
          $('#verify-result').css('color','#ff4d4f').text('验票失败：' + (res.msg || '订单不存在或已验过票'));
        }
        // 无论成败都清掉已解析的码：同一张票重复点会反复提交，
        // 而 order_status 已经是 1，第二次必然 false，用户会误以为系统坏了
        lastVerifyCode = '';
        $('#upload-qrcode').val('');
      },
      error: function(xhr){
        $('#verify-result').css('color','#ff4d4f').text('验票请求失败（HTTP ' + xhr.status + '）');
      }
    });
  });
}); 