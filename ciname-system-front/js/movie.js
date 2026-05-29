$(function(){
  let allMovies = [];
  let filter = { category: '全部', region: '全部', year: '全部' };
  const regionMap = {
    0: '中国大陆', 1: '中国香港', 2: '中国台湾', 3: '美国', 4: '欧洲', 5: '其他'
  };
  let searchKeyword = '';
  let currentCategory = 'hot'; // 默认

  // 读取URL参数
  const urlParams = new URLSearchParams(window.location.search);
  if(urlParams.get('category')) {
    currentCategory = urlParams.get('category');
  }

  function renderFilterOptions(movies) {
    // 分类
    let categorySet = new Set();
    let yearSet = new Set();
    let regionSet = new Set();
    movies.forEach(m => {
      if (m.category) m.category.split('+').forEach(c => categorySet.add(c.trim()));
      if (m.premiere_time) yearSet.add(m.premiere_time.slice(0,4));
      if (regionMap[m.region] !== undefined) regionSet.add(regionMap[m.region]);
    });
    const categories = Array.from(categorySet).sort();
    const years = Array.from(yearSet).sort((a,b)=>b-a);
    const regions = Array.from(regionSet);
    let html = '';
    // 新增：分类筛选，增加"全部"
    html += '<div class="filter-row"><span class="filter-label">分类：</span>';
    html += `<span class="filter-btn${currentCategory==='all'?' active':''}" data-type="maincategory" data-value="all">全部</span>`;
    html += `<span class="filter-btn${currentCategory==='hot'?' active':''}" data-type="maincategory" data-value="hot">正在热映</span>`;
    html += `<span class="filter-btn${currentCategory==='coming'?' active':''}" data-type="maincategory" data-value="coming">即将上映</span>`;
    html += `<span class="filter-btn${currentCategory==='classic'?' active':''}" data-type="maincategory" data-value="classic">经典影片</span>`;
    html += '</div>';
    html += '<div class="filter-row"><span class="filter-label">类型：</span>';
    html += `<span class="filter-btn${filter.category==='全部'?' active':''}" data-type="category" data-value="全部">全部</span>`;
    categories.forEach(c => {
      html += `<span class="filter-btn${filter.category===c?' active':''}" data-type="category" data-value="${c}">${c}</span>`;
    });
    html += '</div>';
    html += '<div class="filter-row"><span class="filter-label">地区：</span>';
    html += `<span class="filter-btn${filter.region==='全部'?' active':''}" data-type="region" data-value="全部">全部</span>`;
    regions.forEach(r => {
      html += `<span class="filter-btn${filter.region===r?' active':''}" data-type="region" data-value="${r}">${r}</span>`;
    });
    html += '</div>';
    html += '<div class="filter-row"><span class="filter-label">年份：</span>';
    html += `<span class="filter-btn${filter.year==='全部'?' active':''}" data-type="year" data-value="全部">全部</span>`;
    years.forEach(y => {
      html += `<span class="filter-btn${filter.year===y?' active':''}" data-type="year" data-value="${y}">${y}</span>`;
    });
    html += '</div>';
    $('#movie-filter').html(html);
  }

  function renderMovies(movies) {
    const $grid = $('#movie-grid');
    $grid.empty();
    movies.forEach(m => {
      let showBuyBtn = (currentCategory === 'hot');
      $grid.append(`
        <div class="movie-card movie-card-custom" data-id="${m.id}">
          <div class="movie-img-bar">
            <img class="movie-poster" src="img/${m.image}" alt="${m.name}">
          </div>
          <div class="movie-info-below">
            <div class="movie-title">${m.name}</div>
            <div class="movie-score">${m.score ? m.score : '--'}</div>
            ${showBuyBtn ? `<button class='buy-btn' data-id='${m.id}'>购票</button>` : ''}
          </div>
        </div>
      `);
    });
    // 购票按钮点击事件
    $grid.off('click', '.buy-btn');
    $grid.on('click', '.buy-btn', function(e) {
      e.stopPropagation();
      const movieId = $(this).data('id');
      if (movieId) {
        window.location.href = 'movie-detail.html?id=' + movieId;
      }
    });
    // 整卡片点击跳转信息页
    $grid.off('click', '.movie-card-custom');
    $grid.on('click', '.movie-card-custom', function(e) {
      if ($(e.target).hasClass('buy-btn')) return;
      const movieId = $(this).data('id');
      if (movieId) {
        window.location.href = 'movie-info.html?id=' + movieId;
      }
    });
  }

  function filterMovies() {
    let filtered = allMovies.filter(m => {
      // 分类
      let catOk = filter.category==='全部' || (m.category && m.category.split('+').includes(filter.category));
      // 地区
      let regOk = filter.region==='全部' || regionMap[m.region]===filter.region;
      // 年份
      let yearOk = filter.year==='全部' || (m.premiere_time && m.premiere_time.startsWith(filter.year));
      // 搜索
      let searchOk = !searchKeyword || (m.name && m.name.indexOf(searchKeyword)!==-1);
      return catOk && regOk && yearOk && searchOk;
    });
    renderMovies(filtered);
  }

  function isHot(m) {
    const now = new Date();
    if(m.schedule_start && new Date(m.schedule_start) <= now && (!m.schedule_end || new Date(m.schedule_end) > now)) return true;
    return false;
  }
  function isComing(m) {
    const now = new Date();
    if(!m.schedule_start || new Date(m.schedule_start) > now) return true;
    return false;
  }
  function isClassic(m) {
    return !!m.schedule_end;
  }

  function renderMoviesByCategory() {
    let filtered = allMovies.filter(m => {
      // 分类主控
      if(currentCategory==='hot' && !isHot(m)) return false;
      if(currentCategory==='coming' && !isComing(m)) return false;
      if(currentCategory==='classic' && !isClassic(m)) return false;
      // 其它筛选
      let catOk = filter.category==='全部' || (m.category && m.category.split('+').includes(filter.category));
      let regOk = filter.region==='全部' || regionMap[m.region]===filter.region;
      let yearOk = filter.year==='全部' || (m.premiere_time && m.premiere_time.startsWith(filter.year));
      let searchOk = !searchKeyword || (m.name && m.name.indexOf(searchKeyword)!==-1);
      return catOk && regOk && yearOk && searchOk;
    });
    renderMovies(filtered);
  }

  // 加载所有电影
  $.get('http://127.0.0.1:8080/api/all-movies', function(data){
    allMovies = data;
    // 需要 schedule_start/schedule_end 字段
    $.get('http://127.0.0.1:8080/api/all-movies', function(fullData){
      allMovies.forEach((m,i)=>{
        m.schedule_start = fullData[i].schedule_start;
        m.schedule_end = fullData[i].schedule_end;
        m.premiere_time = fullData[i].premiere_time;
        m.region = fullData[i].region;
        m.category = fullData[i].category;
      });
      renderMoviesByCategory();
      renderFilterOptions(allMovies);
    });
  });

  // 绑定筛选点击事件
  $(document).on('click', '.filter-btn', function(){
    const type = $(this).data('type');
    const value = $(this).data('value');
    if(type === 'maincategory') {
      currentCategory = value;
      renderMoviesByCategory();
      renderFilterOptions(allMovies);
      return;
    }
    filter[type] = value;
    renderFilterOptions(allMovies);
    renderMoviesByCategory();
  });

  // 搜索事件
  $('#movie-search-btn').on('click', function(){
    searchKeyword = $('#movie-search-input').val().trim();
    filterMovies();
  });

  $('#movie-search-input').on('keydown', function(e){
    if(e.key==='Enter'){
      searchKeyword = $(this).val().trim();
      filterMovies();
    }
  });

  // 导航栏"我的"点击事件，自动跳转到对应中心页面
  $('#nav-mine').off('click').on('click', function(e){
    e.preventDefault();
    // 检查登录状态
    const loginUser = localStorage.getItem('loginUser');
    const isAdmin = localStorage.getItem('isAdmin');
    
    if(!loginUser){
      window.location.href = 'login.html';
    }else if(isAdmin==='1'){
      window.location.href = 'mine-admin.html';
    }else{
      window.location.href = 'mine-user.html';
    }
  });
}); 