// 选座静态演示，10x10座位，部分已售，支持点击选中变绿色
let selectedSeats = new Set();
let lastOccupied = new Set();
function seatKey(row, col) { return row + '-' + col; }
function updateLabel() {
  const arr = Array.from(selectedSeats).map(key => {
    const [row, col] = key.split('-').map(Number);
    let seat = seatMap[row] && seatMap[row][col] ? seatMap[row][col] : { status: -1, vip: 0, type: 0 };
    let type = seat.type !== undefined ? seat.type : seat.vip;
    const basePrice = parseFloat(getQueryParam('price')) || 0;
    let seatPrice = basePrice;
    
    // 根据座位类型添加额外费用
    if (type === 1) {
      seatPrice += 5;
      return `${row+1}排${(col+1).toString().padStart(2,'0')}座(贵宾位￥${seatPrice})`;
    } else if (type === 2) {
      seatPrice += 10;
      return `${row+1}排${(col+1).toString().padStart(2,'0')}座(情侣位￥${seatPrice})`;
    } else {
      return `${row+1}排${(col+1).toString().padStart(2,'0')}座(￥${seatPrice})`;
    }
  });
  
  // 显示在右侧信息区
  const seatRow = document.getElementById('seat-row');
  if (seatRow) {
    seatRow.textContent = arr.length ? `座位：${arr.join('，')}` : '座位：';
  }
  
  // 动态更新总价
  updateTotal();
}
let seatDataArr = [];
let seatMap = [];

function fetchSeatData() {
  const cinemaName = getQueryParam('cinemaName');
  const hallName = getQueryParam('hallName');
  const startTime = getQueryParam('startTime');
  const date = getQueryParam('date');
  const scheduleId = getQueryParam('scheduleId');
  if (!cinemaName || !hallName || !startTime || !date) return;
  $.ajax({
    url: 'http://127.0.0.1:8080/api/order/drawseat',
    method: 'GET',
    data: {
      cinemaName: cinemaName,
      hallName: hallName,
      startTime: startTime,
      date: date,
      scheduleId:scheduleId
    },
    success: function(data) {
      seatMap = [];
      // 去除所有空格和回车
      data = data.replace(/\s+/g, '');
      // 分割成每个座位
      const arr = data.split('),(');
      arr[0] = arr[0].replace('(', '');
      arr[arr.length-1] = arr[arr.length-1].replace(')', '');
      arr.forEach(item => {
        const [row, col, status, vip] = item.split(',').map(Number);
        if (!seatMap[row-1]) seatMap[row-1] = [];
        seatMap[row-1][col-1] = { status, vip };
      });
      console.log('seatMap:', seatMap); // 打印 seatMap 结构
      drawSeats();
    },
    error: function() {
      alert('座位数据加载失败');
    }
  });
}

function drawSeats() {
  const canvas = document.getElementById('seat-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const seatSize = 32;
  const seatGap = 12;
  const corner = 7;
  const offsetX = (canvas.width - (seatSize * 10 + seatGap * 9)) / 2;
  const offsetY = (canvas.height - (seatSize * 10 + seatGap * 9)) / 2;
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 10; col++) {
      let seat = seatMap[row] && seatMap[row][col] ? seatMap[row][col] : { status: -1, vip: 0, type: 0 };
      // 兼容老数据
      let type = seat.type !== undefined ? seat.type : seat.vip;
      if (seat.status === -1) continue; // 无座位
      // 情侣座处理
      if (type === 2) {
        // 只在情侣座的左边一格画（假设情侣座总是成对出现，且左边一格type=2，右边一格type=2）
        let rightSeat = seatMap[row] && seatMap[row][col+1] ? seatMap[row][col+1] : null;
        if (rightSeat && (rightSeat.type !== undefined ? rightSeat.type : rightSeat.vip) === 2) {
          // 画一个宽度为2倍的座位
          ctx.save();
          ctx.beginPath();
          ctx.rect(offsetX + col * (seatSize + seatGap), offsetY + row * (seatSize + seatGap), seatSize * 2 + seatGap, seatSize);
          ctx.fillStyle = seat.status === 1 ? '#e74c3c' : (selectedSeats.has(seatKey(row, col)) || selectedSeats.has(seatKey(row, col+1))) ? '#4caf50' : '#ff69b4';
          ctx.fill();
          ctx.strokeStyle = '#ff1493';
          ctx.lineWidth = 2;
          ctx.stroke();
          // 爱心标识
          ctx.fillStyle = '#fff';
          ctx.font = '16px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('♥', offsetX + col * (seatSize + seatGap) + seatSize, offsetY + row * (seatSize + seatGap) + seatSize/2 + 6);
          ctx.restore();
          // 跳过右边一格
          col++;
          continue;
        }
      }
      // 普通/贵宾座绘制（原有逻辑）
      let fillColor = '#fff';
      let borderStyle = 'solid';
      if (seat.status === 1) fillColor = '#e74c3c'; // 已售
      else if (selectedSeats.has(seatKey(row, col))) fillColor = '#4caf50'; // 选中
      else if (type === 1) borderStyle = 'dashed'; // 贵宾区
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(offsetX + col * (seatSize + seatGap) + corner, offsetY + row * (seatSize + seatGap));
      ctx.lineTo(offsetX + col * (seatSize + seatGap) + seatSize - corner, offsetY + row * (seatSize + seatGap));
      ctx.quadraticCurveTo(offsetX + col * (seatSize + seatGap) + seatSize, offsetY + row * (seatSize + seatGap), offsetX + col * (seatSize + seatGap) + seatSize, offsetY + row * (seatSize + seatGap) + corner);
      ctx.lineTo(offsetX + col * (seatSize + seatGap) + seatSize, offsetY + row * (seatSize + seatGap) + seatSize - corner);
      ctx.quadraticCurveTo(offsetX + col * (seatSize + seatGap) + seatSize, offsetY + row * (seatSize + seatGap) + seatSize, offsetX + col * (seatSize + seatGap) + seatSize - corner, offsetY + row * (seatSize + seatGap) + seatSize);
      ctx.lineTo(offsetX + col * (seatSize + seatGap) + corner, offsetY + row * (seatSize + seatGap) + seatSize);
      ctx.quadraticCurveTo(offsetX + col * (seatSize + seatGap), offsetY + row * (seatSize + seatGap) + seatSize, offsetX + col * (seatSize + seatGap), offsetY + row * (seatSize + seatGap) + seatSize - corner);
      ctx.lineTo(offsetX + col * (seatSize + seatGap), offsetY + row * (seatSize + seatGap) + corner);
      ctx.quadraticCurveTo(offsetX + col * (seatSize + seatGap), offsetY + row * (seatSize + seatGap), offsetX + col * (seatSize + seatGap) + corner, offsetY + row * (seatSize + seatGap));
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.strokeStyle = '#b7bfff';
      ctx.lineWidth = 2;
      if (type === 1) {
        ctx.setLineDash([6, 4]);
      } else {
        ctx.setLineDash([]);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
  updateLabel();
}
// 推荐的getQueryParam实现
function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name) || '';
}

// 页面加载后调用fetchSeatData
$(function() {
  fetchSeatData();
  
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
// 动态填充右侧信息
function fillOrderInfo() {
  const movieName = getQueryParam('movieName');
  const cinemaName = getQueryParam('cinemaName');
  const hallName = getQueryParam('hallName');
  const startTime = getQueryParam('startTime');
  const price = getQueryParam('price');
  const image = getQueryParam('image');
  if (movieName) {
    document.querySelector('.order-info .movie-title').textContent = movieName;
  }
  if (cinemaName) {
    document.querySelectorAll('.order-info .info-row')[0].innerHTML = '<span class="label">影院：</span>' + cinemaName;
  }
  if (hallName) {
    document.querySelectorAll('.order-info .info-row')[1].innerHTML = '<span class="label">影厅：</span>' + hallName;
  }
  if (startTime) {
    document.querySelectorAll('.order-info .info-row')[2].innerHTML = '<span class="label">场次：</span><span style="color:#ff4d4f;">' + startTime + '</span>';
  }
  if (price) {
    document.querySelector('.order-info .price-row').textContent = '票价：￥' + price + '/张 (贵宾位+5元，情侣位+10元)';
    document.querySelector('.order-info .total-row').textContent = '总价：￥' + price;
  }
  if (image) {
    document.querySelector('.order-info .movie-poster').src = image;
  }
}
fillOrderInfo();
document.getElementById('seat-canvas').addEventListener('mousedown', function(e) {
  const rect = this.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  const seatSize = 32, seatGap = 12, corner = 7;
  const offsetX = (this.width - (seatSize * 10 + seatGap * 9)) / 2;
  const offsetY = (this.height - (seatSize * 10 + seatGap * 9)) / 2;
  let found = false;
  for (let row = 0; row < 10 && !found; row++) {
    for (let col = 0; col < 10 && !found; col++) {
      let seat = seatMap[row] && seatMap[row][col] ? seatMap[row][col] : { status: -1, vip: 0, type: 0 };
      let type = seat.type !== undefined ? seat.type : seat.vip;
      if (seat.status === -1) continue;
      const sx = offsetX + col * (seatSize + seatGap);
      const sy = offsetY + row * (seatSize + seatGap);
      // 情侣座点击区域扩大为两格
      if (type === 2) {
        let rightSeat = seatMap[row] && seatMap[row][col+1] ? seatMap[row][col+1] : null;
        if (rightSeat && (rightSeat.type !== undefined ? rightSeat.type : rightSeat.vip) === 2) {
          // 判断点击是否在情侣座区域
          if (x >= sx && x <= sx + seatSize * 2 + seatGap && y >= sy && y <= sy + seatSize) {
            const key1 = seatKey(row, col);
            const key2 = seatKey(row, col+1);
            if (selectedSeats.has(key1) && selectedSeats.has(key2)) {
              selectedSeats.delete(key1);
              selectedSeats.delete(key2);
            } else {
              selectedSeats.add(key1);
              selectedSeats.add(key2);
            }
            found = true;
            break;
          }
          col++; // 跳过右边一格
          continue;
        }
      }
      // 普通/贵宾座
      if (x >= sx && x <= sx + seatSize && y >= sy && y <= sy + seatSize) {
        if (seat.status === 1) return; // 已售不能选
        const key = seatKey(row, col);
        if (selectedSeats.has(key)) {
          selectedSeats.delete(key);
        } else {
          selectedSeats.add(key);
        }
        found = true;
      }
    }
  }
  if (found) {
    drawSeats();
    updateTotal(); // 更新价格
  }
});
// 生成14位纯数字验证码
function generateVerifyCode() {
  let code = '';
  for (let i = 0; i < 14; i++) {
    code += Math.floor(Math.random() * 10);
  }
  return code;
}
document.querySelector('.order-info .buy-btn').addEventListener('click', function() {
  // 检查是否选择了座位
  if (selectedSeats.size === 0) {
    alert('请先选择座位');
    return;
  }
  
  // 获取订单信息
  const movieName = getQueryParam('movieName');
  const cinemaName = getQueryParam('cinemaName');
  const hallName = getQueryParam('hallName');
  const startTime = getQueryParam('startTime');
  const endTime = getQueryParam('endTime'); // 新增：获取结束时间
  const price = getQueryParam('price');
  const date = getQueryParam('date');
  
  // 获取用户信息
  const userName = localStorage.getItem('loginUser') || '未知用户';
  const userId = localStorage.getItem('userId') || '未知ID';
  
  // 获取座位信息
  const seats = Array.from(selectedSeats).map(key => {
    const [row, col] = key.split('-').map(Number);
    return `${row+1}排${(col+1).toString().padStart(2,'0')}座`;
  }).join(',');
  console.log('下单座位信息 seat_str:', seats); // 调试用
  
  const total = document.querySelector('.order-info .total-row').textContent.replace('总价：','');
  const scheduleId = getQueryParam('scheduleId');
  
  // 获取当前时间作为购买时间
  const now = new Date();
  const purchaseTime = now.toLocaleString('zh-CN');
  
  // 生成验证码
  const verifyCode = generateVerifyCode();
  
  // 显示订单确认弹窗
  const orderDetails = `
    <div style="text-align: left; line-height:1.8">
      <p><strong>用户名：</strong>${userName}</p>
      <p><strong>用户ID：</strong>${userId}</p>
      <p><strong>电影名：</strong>${movieName}</p>
      <p><strong>电影院名：</strong>${cinemaName}</p>
      <p><strong>大厅名：</strong>${hallName}</p>
      <p><strong>购买时间：</strong>${purchaseTime}</p>
      <p><strong>座位信息：</strong>${seats}</p>
      <p><strong>开始时间：</strong>${startTime}</p>
      <p><strong>结束时间：</strong>${endTime}</p>
      <p><strong>日期：</strong>${date}</p>
      <p><strong>总价：</strong>${total}</p>
      <p><strong>验证码：</strong>${verifyCode}</p>
    </div>
  `;
  
  if (confirm(`确认订单信息：\n\n${orderDetails}\n\n确认提交订单吗？`)) {
    // 生成orderId
    const orderId = 'OD' + Date.now() + Math.floor(Math.random()*1000);
    // 订单状态，1为已支付
    const orderStatus = 1;
    // 提交订单到后端
    $.ajax({
      url: 'http://localhost:8080/api/order/submit',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({
        scheduleId,
        seats: Array.from(selectedSeats),
        orderId: orderId,
        userId: userId,
        userName: userName,
        movieId: getQueryParam('movieId'),
        movieName: movieName,
        scheduleDate: date,
        startTime: startTime,
        endTime: endTime,
        seat_str: seats, // 改为seat_str
        verifyCode: verifyCode,
        buyTime: purchaseTime,
        orderStatus: orderStatus,
        ciname_name: cinemaName, // 改为ciname_name
        hallName: hallName
      }),
      success: function(res) {
        // 跳转到订单完成页，带参数
        window.location.href = `order.html?movieName=${encodeURIComponent(movieName)}&cinemaName=${encodeURIComponent(cinemaName)}&seats=${encodeURIComponent(seats)}&total=${encodeURIComponent(total)}&verifyCode=${encodeURIComponent(verifyCode)}`;
      },
      error: function() {
        alert('订单提交失败');
      }
    });
  }
});
// 删除原 seat-label 的内容显示
if(document.getElementById('seat-label')){
  document.getElementById('seat-label').style.display = 'none';
}

let selectedGoods = {}; // {goodsId: count}
let goodsData = [];

function renderGoods() {
  const $list = $('#goods-list');
  $list.empty();
  goodsData.forEach(g => {
    const isSelected = selectedGoods[g.id];
    $list.append(`
      <div class="goods-card ${isSelected ? 'selected' : ''}" data-id="${g.id}" style="
        width: 100%;
        max-width: 220px;
        background: ${isSelected ? 'linear-gradient(135deg, #ff69b4 0%, #ff1493 100%)' : 'linear-gradient(135deg, rgba(35,35,74,0.95) 0%, rgba(60,30,110,0.95) 100%)'};
        border-radius: 22px;
        box-shadow: ${isSelected ? '0 8px 32px #ff69b466, 0 0 0 2px #ff69b4' : '0 4px 20px #6c63ff22, 0 0 0 1px rgba(255,255,255,0.1)'};
        padding: 32px 0 28px 0;
        text-align: center;
        cursor: pointer;
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transform: ${isSelected ? 'translateY(-4px) scale(1.02)' : 'translateY(0) scale(1)'};
        overflow: hidden;
        margin: 0 12px 10px 12px;
      ">
        ${isSelected ? '<div style="position:absolute;top:-2px;right:-2px;width:28px;height:28px;background:#fff;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.2);"><span style="color:#ff69b4;font-size:16px;font-weight:bold;">✓</span></div>' : ''}
        <div style="padding:0 20px;box-sizing:border-box;width:100%;display:flex;flex-direction:column;align-items:center;">
          <div style="
            width: 120px;
            height: 120px;
            border-radius: 20px;
            margin: 0 auto 24px auto;
            position: relative;
            overflow: hidden;
            box-shadow: 0 4px 16px rgba(0,0,0,0.3);
            background: ${isSelected ? '#fff' : '#2a2a4a'};
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <img src="img/${g.image}" style="
              width: 100%;
              height: 100%;
              object-fit: cover;
              border-radius: 20px;
              transition: transform 0.3s ease;
              ${isSelected ? 'transform: scale(1.1);' : ''}
            ">
          </div>
          <div style="
            font-weight: bold;
            color: ${isSelected ? '#fff' : '#fff'};
            margin: 12px 0 14px 0;
            font-size: 1.22em;
            text-shadow: ${isSelected ? '0 2px 4px rgba(0,0,0,0.3)' : 'none'};
            letter-spacing: 0.5px;
            line-height: 1.2;
          ">${g.name}</div>
          <div style="
            color: ${isSelected ? '#fff' : '#ff69b4'};
            font-weight: bold;
            font-size: 1.35em;
            margin: 10px 0 14px 0;
            text-shadow: ${isSelected ? '0 2px 4px rgba(0,0,0,0.3)' : '0 0 8px #ff69b444'};
          ">￥${g.price}</div>
          <div style="
            color: ${isSelected ? 'rgba(255,255,255,0.9)' : '#b7bfff'};
            font-size: 1.05em;
            margin: 10px 0 20px 0;
            min-height: 52px;
            line-height: 1.5;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0 10px;
          ">${g.description || ''}</div>
          ${g.size ? `<div style="
            color: ${isSelected ? 'rgba(255,255,255,0.8)' : '#aaa'};
            font-size: 1.05em;
            margin-bottom: 18px;
            padding: 10px 18px;
            background: ${isSelected ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.1)'};
            border-radius: 16px;
            font-weight: bold;
          ">${g.size}</div>` : ''}
        </div>
        <div class="goods-select-btn" style="margin-top: 18px;width:100%;display:flex;">
          <button style="
            width:100%;
            padding: 14px 0;
            border-radius: 20px;
            border: none;
            background: ${isSelected ? 'rgba(255,255,255,0.2)' : 'linear-gradient(90deg, #6c63ff 60%, #b7bfff 100%)'};
            color: ${isSelected ? '#fff' : '#fff'};
            cursor: pointer;
            font-weight: bold;
            font-size: 1.15em;
            transition: all 0.2s ease;
            box-shadow: ${isSelected ? '0 2px 8px rgba(0,0,0,0.2)' : '0 2px 8px #6c63ff33'};
            letter-spacing: 0.5px;
            backdrop-filter: blur(10px);
          ">${isSelected ? '已选中' : '选中'}</button>
        </div>
        ${isSelected ? '<div style="position:absolute;bottom:0;left:0;right:0;height:3px;background:linear-gradient(90deg, #fff 0%, #ff69b4 100%);"></div>' : ''}
      </div>
    `);
  });
}

function updateTotal() {
  // 计算座位金额
  const basePrice = parseFloat(getQueryParam('price')) || 0;
  const seatCount = selectedSeats.size || 0;
  let seatTotal = 0;
  
  // 计算每个座位的价格（包括额外费用）
  selectedSeats.forEach(seatKey => {
    const [row, col] = seatKey.split('-').map(Number);
    let seat = seatMap[row] && seatMap[row][col] ? seatMap[row][col] : { status: -1, vip: 0, type: 0 };
    let type = seat.type !== undefined ? seat.type : seat.vip;
    
    let seatPrice = basePrice;
    
    // 根据座位类型添加额外费用
    if (type === 1) {
      // 贵宾位：加5元
      seatPrice += 5;
    } else if (type === 2) {
      // 情侣位：加10元
      seatPrice += 10;
    }
    
    seatTotal += seatPrice;
  });
  
  // 计算商品金额
  let goodsTotal = 0;
  Object.keys(selectedGoods).forEach(id => {
    const g = goodsData.find(x => x.id == id);
    if (g) goodsTotal += parseFloat(g.price) * selectedGoods[id];
  });
  
  // 更新右侧主总价区
  const totalRow = document.querySelector('.order-info .total-row');
  if (totalRow) {
    totalRow.textContent = `总价：￥${(seatTotal + goodsTotal).toFixed(2)}`;
  }
}

// 获取商品数据
$.get('http://localhost:8080/api/goods', function(data) {
  goodsData = data;
  renderGoods();
});

// 商品选中事件
$(document).on('click', '.goods-card', function() {
  const id = $(this).data('id');
  const $card = $(this);
  
  // 添加点击动画效果
  $card.css('transform', 'scale(0.95)');
  setTimeout(() => {
    $card.css('transform', '');
  }, 150);
  
  if (selectedGoods[id]) {
    delete selectedGoods[id];
  } else {
    selectedGoods[id] = 1;
  }
  renderGoods();
  updateTotal();
});

// 添加悬停效果
$(document).on('mouseenter', '.goods-card', function() {
  if (!$(this).hasClass('selected')) {
    $(this).css({
      'transform': 'translateY(-2px) scale(1.01)',
      'box-shadow': '0 6px 24px #6c63ff44, 0 0 0 1px rgba(255,255,255,0.15)'
    });
  }
});

$(document).on('mouseleave', '.goods-card', function() {
  if (!$(this).hasClass('selected')) {
    $(this).css({
      'transform': 'translateY(0) scale(1)',
      'box-shadow': '0 4px 20px #6c63ff22, 0 0 0 1px rgba(255,255,255,0.1)'
    });
  }
}); 