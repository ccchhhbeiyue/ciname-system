$(function(){
  // 返回首页按钮点击事件
  $('#back-home-btn').on('click', function(){
    window.location.href = 'index.html';
  });
  
  // 注册按钮点击事件
  $('#register-btn').on('click', function(){
    window.location.href = 'register.html';
  });
  
  $('#login-btn').on('click', function(){
    const account = $('#login-account').val().trim();
    const password = $('#login-password').val().trim();
    if(!account || !password){
      $('#login-tip').text('请输入账号和密码');
      return;
    }
    // 先请求用户接口
    $.ajax({
      url: 'http://localhost:8080/api/user/login',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ account, password }),
      success: function(res){
        // 兼容后端返回结构为 res 或 res.data
        var user = res && res.data ? res.data : res;
        if(user && user.name){
          // 用户登录成功
          localStorage.setItem('loginUser', user.name);//user_name
          localStorage.setItem('userId', user.id); //user_id
          localStorage.setItem('userAccount', user.account);
          window.location.href = 'index.html?loginUser=' + encodeURIComponent(user.name);
        }else{
          // 再请求管理员接口
          $.ajax({
            url: 'http://localhost:8080/api/admin/login',
            method: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({ account, password }),
            success: function(res2){
              if(res2 && res2.name){
                localStorage.setItem('loginUser', res2.name);//管理员名
                localStorage.setItem('userId', res2.id); //管理员id
                window.location.href = 'index.html?loginUser=' + encodeURIComponent(res2.name) + '&isAdmin=1';
              }else{
                $('#login-tip').text('账号或密码错误');
              }
            },
            error: function(){
              $('#login-tip').text('登录失败，请稍后重试');
            }
          });
        }
      },
      error: function(){
        // 用户接口异常时也尝试管理员接口
        $.ajax({
          url: 'http://localhost:8080/api/admin/login',
          method: 'POST',
          contentType: 'application/json',
          data: JSON.stringify({ account, password }),
          success: function(res2){
            if(res2 && res2.name){
              localStorage.setItem('loginUser', res2.name);//管理员名
              localStorage.setItem('userId', res2.id); //管理员id
              window.location.href = 'index.html?loginUser=' + encodeURIComponent(res2.name) + '&isAdmin=1';
            }else{
              $('#login-tip').text('账号或密码错误');
            }
          },
          error: function(){
            $('#login-tip').text('登录失败，请稍后重试');
          }
        });
      }
    });
  });
  $('.login-input').on('keydown', function(e){
    if(e.key==='Enter') $('#login-btn').click();
  });
}); 