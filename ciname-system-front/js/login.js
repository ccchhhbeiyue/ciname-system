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
    // 管理员登录兜底：用户表里没这个人时才走这里
    // 抽成函数是为了消掉原来 success/error 两个分支里的重复代码（改一处忘一处的温床）
    function tryAdminLogin(){
      $.ajax({
        url: 'http://localhost:8080/api/admin/login',
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ account, password }),
        success: function(res2){
          if(res2 && res2.code === 200){
            localStorage.setItem('loginUser', res2.data.name);//管理员名
            localStorage.setItem('userId', res2.data.id); //管理员id
            localStorage.setItem('token',res2.data.token);
            window.location.href = 'index.html?loginUser=' + encodeURIComponent(res2.data.name) + '&isAdmin=1';
          }else{
            // 用户表、管理员表都没登录成功，这里才是唯一的提示点
            $('#login-tip').text('账号或密码错误');
          }
        },
        error: function(){
          $('#login-tip').text('登录失败，请稍后重试');
        }
      });
    }

    // 先请求用户接口
    $.ajax({
      url: 'http://localhost:8080/api/user/login',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ account, password }),
      success: function(res){
        if(res && res.code === 200 && res.data && res.data.name){
          // 用户登录成功
          var user = res.data;
          localStorage.setItem('loginUser', user.name);//user_name
          localStorage.setItem('userId', user.id); //user_id
          localStorage.setItem('userAccount', user.account);
          localStorage.setItem('token',user.token);
          window.location.href = 'index.html?loginUser=' + encodeURIComponent(user.name);
          return;
        }
        // 后端返回 code 401（用户表里没这个账号）是这段代码预期中的正常分支，
        // 不是错误，所以不弹窗，直接静默转管理员登录
        tryAdminLogin();
      },
      error: function(){
        // 用户接口异常时也尝试管理员接口
        tryAdminLogin();
      }
    });
  });
  $('.login-input').on('keydown', function(e){
    if(e.key==='Enter') $('#login-btn').click();
  });
}); 