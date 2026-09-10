$(function(){
  const loginUser = localStorage.getItem('loginUser');
  const userAccount = localStorage.getItem('userAccount');
  const isAdmin = localStorage.getItem('isAdmin');
  if(!userAccount || isAdmin==='1'){
    window.location.href = 'login.html';
    return;
  }
  // 页面初始只显示基本信息区域
  $('#basic-info-area').show();
  $('#basic-info-btn').addClass('active').css({'color':'#ff4d4f','background':'#fff','font-weight':'bold','box-shadow':'0 2px 8px #ffb6c122'});
  $('#order-btn').removeClass('active').css({'color':'#888','background':'','font-weight':'','box-shadow':''});
  // 头像下拉菜单逻辑
  $('.avatar-btn').on('click', function(e){
    $('#avatar-dropdown').toggle();
    e.stopPropagation();
  });
  $('#logout-link').on('click', function(){
    localStorage.removeItem('loginUser');
    localStorage.removeItem('userAccount');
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

  // 用户信息自动获取与表单填充
  $.get('http://localhost:8080/api/user/info', function(res){
    if(res.code===200) {
      const u=res.data;
      $('#user-nickname').val(u.name || '');
      $('#user-avatar').attr('src', 'img/' + (u.avatar || 'avatar1.jpg'));
      if(u.gender === '男') $('input[name="user-gender"][value="男"]').prop('checked', true);
      if(u.gender === '女') $('input[name="user-gender"][value="女"]').prop('checked', true);
      $('#user-birthday').val(u.birthday ? u.birthday.substring(0,10) : '');
      $('#user-signature').val(u.signature || '');
    }
  });

  // 保存编辑后的信息
  $('#user-save-btn').on('click', function(){
    const data = {
      name: $('#user-nickname').val().trim(),
      avatar: $('#user-avatar').attr('src').replace(/^img\//,''),
      gender: $('input[name="user-gender"]:checked').val() || '',
      birthday: $('#user-birthday').val(),
      signature: $('#user-signature').val().trim()
    };
    $.ajax({
      url: 'http://localhost:8080/api/user/update',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify(data),
      success: function(res){
        if(res.code=== 200){
          alert('保存成功！');
        }else{
          alert('保存失败，请重试');
        }
      },
      error: function(){
        alert('保存失败，请检查网络');
      }
    });
  });

  // 菜单切换逻辑
  $('#basic-info-btn').on('click', function(){
    $('#basic-info-area').show();
    $('#order-info-area').hide();
    $('#basic-info-btn').addClass('active').css({'color':'#ff4d4f','background':'#fff','font-weight':'bold','box-shadow':'0 2px 8px #ffb6c122'});
    $('#order-btn').removeClass('active').css({'color':'#888','background':'','font-weight':'','box-shadow':''});
  });
  $('#order-btn').on('click', function(){
    $('#basic-info-area').hide();
    $('#order-info-area').show();
    $('#order-btn').addClass('active').css({'color':'#ff4d4f','background':'#fff','font-weight':'bold','box-shadow':'0 2px 8px #ffb6c122'});
    $('#basic-info-btn').removeClass('active').css({'color':'#888','background':'','font-weight':'','box-shadow':''});
    
    // 加载用户订单信息
    loadUserOrders();
  });
  
  // 加载用户订单信息
  function loadUserOrders() {
    // 这里原有 if(!userId) 守卫，但 userId 在本文件从未声明（运行时 ReferenceError，
    // 导致整个函数当场死掉、列表空白）。身份已收归服务端：后端从 JWT claims 取 userId，
    // token 缺失/过期时返 401，由 common.js 统一清 token 并跳登录页，这个守卫已无存在必要。
    $.get('http://localhost:8080/api/order/user', function(orders) {
      if (!orders || orders.length === 0) {
        $('#order-list').html('<div style="color:#aaa;text-align:center;padding:20px;">暂无订单</div>');
        return;
      }
      
      let html = '';
      orders.forEach(function(order) {
        const statusText = getOrderStatusText(order.order_status);
        const statusColor = getOrderStatusColor(order.order_status);
        
        html += `
          <div style="background:#f8f9fa;border-radius:12px;padding:20px;margin-bottom:16px;border-left:4px solid ${statusColor};">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:12px;">
              <div style="font-size:1.2em;font-weight:bold;color:#23234a;">${order.movie_name || '未知电影'}</div>
              <div style="padding:4px 12px;border-radius:6px;background:${statusColor};color:#fff;font-size:0.9em;">${statusText}</div>
            </div>
            <div style="color:#666;font-size:0.95em;line-height:1.6;">
              <div><strong>影院：</strong>${order.ciname_name || '未知影院'}</div>
              <div><strong>日期：</strong>${order.schedule_date || '未知日期'}</div>
              <div><strong>时间：</strong>${order.start_time || '未知时间'} - ${order.end_time || '未知时间'}</div>
              <div><strong>座位：</strong>${order.seat_str || '未知座位'}</div>
              <div><strong>验证码：</strong>${order.verify_code || '未知验证码'}</div>
              <div><strong>购买时间：</strong>${order.buy_time || '未知时间'}</div>
              ${order.issuing_time ? `<div><strong>出票时间：</strong>${order.issuing_time}</div>` : ''}
            </div>
            ${order.order_status === 0 ? 
              `<div style="margin-top:12px;text-align:right;">
                <button class="refund-btn" data-order-id="${order.id}" style="background:#ff4d4f;color:#fff;border:none;padding:6px 16px;border-radius:6px;font-size:0.9em;cursor:pointer;">退票</button>
              </div>` : ''
            }
          </div>
        `;
      });
      
      $('#order-list').html(html);
      
      // 绑定退票按钮点击事件
      $('.refund-btn').on('click', function() {
        const orderId = $(this).data('order-id');
        if (confirm('确定要退票吗？退票后将无法恢复。')) {
          refundOrder(orderId);
        }
      });
    }).fail(function(xhr) {
      // 原来写"请检查网络连接"是误导：401（token 失效）、500（服务端异常）也走这里，
      // 带状态码才能区分"网断了"和"后端报错了"
      $('#order-list').html('<div style="color:#ff4d4f;text-align:center;padding:20px;">加载订单失败（HTTP ' + xhr.status + '）</div>');
    });
  }
  
  // 退票功能
  function refundOrder(orderId) {
    $.ajax({
      url: 'http://localhost:8080/api/order/refund',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({orderId: orderId}),
      success: function(res) {
        if (res.success) {
          alert('退票成功！');
          // 重新加载订单列表
          loadUserOrders();
        } else {
          alert('退票失败：' + (res.msg || '未知错误'));
        }
      },
      error: function() {
        alert('退票请求失败，请检查网络连接');
      }
    });
  }
  
  // 获取订单状态文本
  function getOrderStatusText(status) {
    switch(status) {
      case 0: return '未出票';
      case 1: return '已出票';
      case 2: return '已退票';
      default: return '未知状态';
    }
  }
  
  // 获取订单状态颜色
  function getOrderStatusColor(status) {
    switch(status) {
      case 0: return '#ffb400'; // 橙色
      case 1: return '#4caf50'; // 绿色
      case 2: return '#ff4d4f'; // 红色
      default: return '#999'; // 灰色
    }
  }

  // 头像上传与预览
  $('#change-avatar-btn').on('click', function(){
    $('#avatar-file-input').click();
  });
  $('#avatar-file-input').on('change', function(e){
    const file = e.target.files[0];
    if(!file) return;
    if(!/^image\//.test(file.type)) { alert('请选择图片文件'); return; }
    if(file.size > 5*1024*1024) { alert('图片不能超过5M'); return; }
    // 预览
    const reader = new FileReader();
    reader.onload = function(evt){
      $('#user-avatar').attr('src', evt.target.result);
    };
    reader.readAsDataURL(file);
    // 上传
    const formData = new FormData();
    formData.append('file', file);
    formData.append('filename', 'user_' + userAccount + '_' + Date.now() + '.' + file.name.split('.').pop());
    $.ajax({
      url: 'http://localhost:8080/api/user/uploadAvatar',
      type: 'POST',
      data: formData,
      processData: false,
      contentType: false,
      success: function(res){
        // 成功时后端返回裸字符串 "success:文件名"；
        // 失败时抛 BusinessException，由全局异常处理返回 {code,msg} 对象（HTTP 仍是 200）。
        // 同一接口两种响应形状——这就是字符串契约的代价，后端统一成 Result 后这层判断可去掉。
        if(typeof res === 'string' && res.startsWith('success:')){
          const imgName = res.replace('success:','').trim();
          $('#user-avatar').attr('src', 'img/' + imgName);
          // 自动更新数据库avatar字段（PATCH 语义：只传要改的字段）
          $.ajax({
            url: 'http://localhost:8080/api/user/update',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
              avatar: imgName
            }),
            success: function(updateRes){
              // 图片已落盘但库里没存，刷新后头像会丢，必须明确告诉用户
              if(!updateRes || updateRes.code !== 200){
                alert('头像已上传，但保存失败：' + (updateRes && updateRes.msg ? updateRes.msg : '未知错误'));
              }
            },
            error: function(xhr){
              // 原来没有 error 回调，400/401/500 全部静默失败，bug 因此藏了很久
              alert('头像已上传，但保存失败：HTTP ' + xhr.status);
            }
          });
        }else{
          alert('头像上传失败：' + (res && res.msg ? res.msg : res));
        }
      },
      error: function(xhr){
        alert('头像上传失败：HTTP ' + xhr.status);
      }
    });
  });
}); 