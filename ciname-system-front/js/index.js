// 全局后端接口前缀，方便统一管理
const API_BASE_URL = "http://localhost:8080";

$(function(){
  let allMovies = [];
  let carouselMovies = [];
  let current = 0;
  let timer = null;

  // 检查URL参数和localStorage，决定是否登录
  const urlParams = new URLSearchParams(window.location.search);
  let loginUser = urlParams.get('loginUser');
  let isAdmin = urlParams.get('isAdmin');
  // 如果有参数，存入localStorage
  if(loginUser){
    localStorage.setItem('loginUser', loginUser);
    localStorage.setItem('isAdmin', isAdmin ? '1' : '0');
  }else{
    // 没有参数时从localStorage取
    loginUser = localStorage.getItem('loginUser');
    isAdmin = localStorage.getItem('isAdmin');
  }
  // 弹窗提示
  if(urlParams.get('loginUser')){
    let msg = loginUser + (isAdmin==='1' ? '（管理员）' : '') + '登录成功';
    $('#login-success-toast').text(msg).fadeIn(200);
    setTimeout(function(){
      $('#login-success-toast').fadeOut(300);
      // 清除URL参数，防止刷新重复弹窗
      const url = new URL(window.location.href);
      url.searchParams.delete('loginUser');
      url.searchParams.delete('isAdmin');
      window.history.replaceState(null, '', url.pathname + url.search);
    }, 2000);
  }

  // 获取分类电影
  $.get(API_BASE_URL + '/api/movie-category', function(data){
    // 热映
    renderMovies('#hot-movies', data.hot || []);
    // 即将上映
    renderMovies('#coming-movies', data.coming || []);
    // 经典影片
    renderMovies('#classic-movies', data.classic || []);

    // 轮播区：热映前6条，恶意优先
    let allMovies = data.hot || [];
    let evil = allMovies.find(m => m.name === '恶意');
    let others = allMovies.filter(m => m.name !== '恶意');
    let top6 = [];
    if (evil) {
      top6.push(evil);
      top6 = top6.concat(others.slice(0, 5));
    } else {
      top6 = allMovies.slice(0, 6);
    }
    carouselMovies = top6.map(m => ({
      name: m.name,
      img: `img/${m.name}大屏.png`,
      id: m.id
    }));
    renderCarouselList();
    showPoster(0);
    bindCarouselEvents();
    startAutoPlay();
  });

  function renderMovies(container, list) {
    const $c = $(container);
    $c.empty();
    (list.slice(0, 6)).forEach(m => {
      let btnText = '购票';
      let btnClass = 'buy-btn';
      let btnAction = `window.location.href = 'movie-detail.html?id=${m.id}';`;
      if(container==='#coming-movies'){
        btnText = '预售';
      } else if(container==='#classic-movies'){
        btnText = '查看详情';
        btnAction = `window.location.href = 'movie-info.html?id=${m.id}';`;
      }
      $c.append(`
        <div class="movie-card movie-card-custom" data-id="${m.id}">
          <div class="movie-img-bar">
            <img class="movie-poster" src="img/${m.image}" alt="${m.name}">
          </div>
          <div class="movie-info-below">
            <div class="movie-title">${m.name}</div>
            <div class="movie-score">${m.score ? m.score : '--'}</div>
            <button class="${btnClass}" data-id="${m.id}" data-action="${btnAction.replace(/'/g, '&apos;')}">${btnText}</button>
          </div>
        </div>
      `);
    });
    $c.off('click', '.buy-btn');
    $c.on('click', '.buy-btn', function() {
      const action = $(this).data('action');
      if (action) {
        eval(action);
      } else {
        alert('未获取到电影ID');
      }
    });
    // 新增：卡片区域点击，跳转到电影详情页（非购票按钮）
    $c.off('click', '.movie-card-custom');
    $c.on('click', '.movie-card-custom', function(e) {
      // 如果点击的是购票/详情按钮，直接返回
      if ($(e.target).hasClass('buy-btn')) return;
      const movieId = $(this).data('id');
      if (movieId) {
        window.location.href = 'movie-info.html?id=' + movieId;
      }
    });
  }

  function renderCarouselList() {
    const $list = $('#carousel-movie-list');
    $list.empty();
    carouselMovies.forEach((item, idx) => {
      $list.append(`<div class="hero-movie-item-horizontal${idx===0?' active':''}" data-index="${idx}" data-id="${item.id}">${item.name}</div>`);
    });
    // 绑定点击事件：点击电影名跳转详情
    $list.off('click', '.hero-movie-item-horizontal');
    $list.on('click', '.hero-movie-item-horizontal', function(){
      const movieId = $(this).data('id');
      if (movieId) {
        window.location.href = 'movie-info.html?id=' + movieId;
      }
    });
  }
  function showPoster(idx) {
    current = idx;
    $('#hero-poster-img').attr('src', carouselMovies[idx].img).attr('alt', carouselMovies[idx].name);
    $('.hero-movie-item-horizontal').removeClass('active');
    $('.hero-movie-item-horizontal').eq(idx).addClass('active');
    // 记录当前电影id到海报
    $('#hero-poster-img').attr('data-id', carouselMovies[idx].id);
  }
  function startAutoPlay() {
    timer = setInterval(() => {
      let next = (current + 1) % carouselMovies.length;
      showPoster(next);
    }, 3000);
  }
  function stopAutoPlay() {
    if(timer) clearInterval(timer);
  }
  function bindCarouselEvents() {
    $(document).off('mouseenter', '.hero-movie-item-horizontal');
    $(document).off('mouseleave', '.hero-movie-item-horizontal');
    $(document).on('mouseenter', '.hero-movie-item-horizontal', function(){
      stopAutoPlay();
      showPoster($(this).data('index'));
    });
    $(document).on('mouseleave', '.hero-movie-item-horizontal', function(){
      startAutoPlay();
    });
    $('#hero-poster-img').off('mouseenter').off('mouseleave');
    $('#hero-poster-img').mouseenter(stopAutoPlay).mouseleave(startAutoPlay);
  }

  // 首页大屏海报点击跳转详情
  $('#hero-poster-img').off('click').on('click', function(){
    const movieId = $(this).attr('data-id');
    if (movieId) {
      window.location.href = 'movie-info.html?id=' + movieId;
    }
  });

  // 评分最高排行榜
  $.get(API_BASE_URL + '/api/all-movies', function(data){
    const $score = $('#score-list');
    $score.empty();
    (data.filter(m => m.score !== undefined && m.score !== null)
      .sort((a,b) => (b.score||0)-(a.score||0))
      .slice(0,10)).forEach((m,i) => {
      $score.append(`
        <li data-id="${m.id}" class="rank-movie-item">
          <span class="highlight" style="color:#fff;">${i+1}</span>
          <span class="rank-movie-name" style="cursor:pointer;text-decoration:underline;">${m.name}</span>
          <span>${m.score}</span>
        </li>
      `);
    });
    // 绑定点击事件
    $score.off('click', '.rank-movie-name');
    $score.on('click', '.rank-movie-name', function(){
      const movieId = $(this).closest('li').data('id');
      if (movieId) {
        window.location.href = 'movie-info.html?id=' + movieId;
      }
    });
  });

  // 票房最高排行榜
  $.get(API_BASE_URL + '/api/all-movies', function(data){
    const $box = $('#boxoffice-list');
    $box.empty();
    (data.filter(m => m.box_office !== undefined && m.box_office !== null)
      .sort((a,b) => (b.box_office||0)-(a.box_office||0))
      .slice(0,10)).forEach((m,i) => {
      // 票房以亿元为单位，保留两位小数
      let box = m.box_office;
      let boxStr = box ? (parseFloat(box)/100000000).toFixed(2) + '亿' : '--';
      $box.append(`
        <li data-id="${m.id}" class="rank-movie-item">
          <span class="highlight" style="color:#fff;">${i+1}</span>
          <span class="rank-movie-name" style="cursor:pointer;text-decoration:underline;">${m.name}</span>
          <span>${boxStr}</span>
        </li>
      `);
    });
    // 绑定点击事件
    $box.off('click', '.rank-movie-name');
    $box.on('click', '.rank-movie-name', function(){
      const movieId = $(this).closest('li').data('id');
      if (movieId) {
        window.location.href = 'movie-info.html?id=' + movieId;
      }
    });
  });

  // 头像下拉菜单逻辑
  // 1. 只保留右上角一个头像
  let $avatar = $('.navbar .avatar-btn');
  if($avatar.length > 1){
    $avatar.slice(0, -1).remove(); // 只保留最后一个
    $avatar = $('.navbar .avatar-btn');
  }
  if($avatar.length===0){
    // 若无头像按钮则自动插入
    $('.navbar').append('<div class="avatar-btn" style="margin-left:auto;cursor:pointer;position:relative;"><img src="img/avatar1.jpg" style="width:38px;height:38px;border-radius:50%;background:#23234a;box-shadow:0 2px 8px #6c63ff44;object-fit:cover;"></div>');
    $avatar = $('.navbar .avatar-btn');
  }
  // 2. 登录后点击头像弹出下拉菜单
  $avatar.off('click').on('click', function(e){
    if(!loginUser){
      window.location.href = 'login.html';
      return;
    }
    // 设置菜单内容
    if(isAdmin==='1'){
      $('#center-link').text('管理员中心');
    }else{
      $('#center-link').text('用户中心');
    }
    $('#avatar-dropdown').toggle();
    e.stopPropagation();
  });
  // 3. 点击菜单项
  $('#logout-link').on('click', function(){
    localStorage.removeItem('loginUser');
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('token');
    // 跳转首页并弹窗
    window.location.href = 'index.html?logout=1';
  });
  $('#center-link').on('click', function(){
    if(isAdmin==='1'){
      window.location.href = 'mine-admin.html';
    }else{
      window.location.href = 'mine-user.html';
    }
    $('#avatar-dropdown').hide();
  });
  // 4. 点击其他地方关闭下拉
  $(document).on('click', function(){
    $('#avatar-dropdown').hide();
  });
  $('#avatar-dropdown').on('click', function(e){e.stopPropagation();});

  // 退出登录成功弹窗
  if(urlParams.get('logout')==='1'){
    $('#login-success-toast').text('退出登录成功').fadeIn(200);
    setTimeout(function(){
      $('#login-success-toast').fadeOut(300);
      const url = new URL(window.location.href);
      url.searchParams.delete('logout');
      window.history.replaceState(null, '', url.pathname + url.search);
    }, 2000);
  }

  // 导航栏"我的"点击事件，自动跳转到对应中心页面
  $('#nav-mine').off('click').on('click', function(e){
    e.preventDefault();
    if(!loginUser){
      window.location.href = 'login.html';
    }else if(isAdmin==='1'){
      window.location.href = 'mine-admin.html';
    }else{
      window.location.href = 'mine-user.html';
    }
  });
  // 支持返回首页（可在中心界面加返回按钮，或刷新页面）
  // 这里监听logo点击返回首页
  $('.logo').on('click', function(){
    $('#user-center, #admin-center').hide();
    $('.hero-banner-horizontal, .container, .side-panel, .bottom-glow-lines').show();
  });
}); 