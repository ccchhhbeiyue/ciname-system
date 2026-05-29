$(function(){
  // 返回首页按钮点击事件
  $('#back-home-btn').on('click', function(){
    window.location.href = 'index.html';
  });
  
  // 立即登录按钮点击事件
  $('#login-link-btn').on('click', function(){
    window.location.href = 'login.html';
  });
  
  // 注册按钮点击事件
  $('#register-btn').on('click', function(){
    // 获取表单数据
    const account = $('#register-account').val().trim();
    const password = $('#register-password').val().trim();
    const name = $('#register-name').val().trim();
    const gender = $('input[name="gender"]:checked').val();
    const birthday = $('#register-birthday').val();
    const signature = $('#register-signature').val().trim();
    
    // 表单验证
    if (!account) {
      $('#register-tip').text('请输入账号');
      return;
    }
    if (!password) {
      $('#register-tip').text('请输入密码');
      return;
    }
    if (password.length < 6) {
      $('#register-tip').text('密码长度至少6位');
      return;
    }
    if (!name) {
      $('#register-tip').text('请输入姓名');
      return;
    }
    if (!birthday) {
      $('#register-tip').text('请选择生日');
      return;
    }
    
    // 清空提示信息
    $('#register-tip').text('');
    
    // 发送注册请求
    $.ajax({
      url: 'http://localhost:8080/api/user/register',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({
        account: account,
        password: password,
        name: name,
        gender: gender,
        birthday: birthday,
        signature: signature
      }),
      success: function(res) {
        if (res.success) {
          alert('注册成功！请登录');
          window.location.href = 'login.html';
        } else {
          $('#register-tip').text(res.message || '注册失败，请重试');
        }
      },
      error: function() {
        $('#register-tip').text('注册失败，请检查网络连接');
      }
    });
  });
  
  // 回车键提交
  $('.register-input').on('keydown', function(e){
    if(e.key === 'Enter') {
      $('#register-btn').click();
    }
  });
}); 