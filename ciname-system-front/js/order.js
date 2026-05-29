// 解析URL参数并渲染订单信息
function getQueryParam(name) {
  const url = new URL(window.location.href);
  return url.searchParams.get(name) || '';
}
document.getElementById('movieName').textContent = getQueryParam('movieName');
document.getElementById('cinemaName').textContent = getQueryParam('cinemaName');
document.getElementById('seats').textContent = getQueryParam('seats');
document.getElementById('total').textContent = getQueryParam('total');
document.getElementById('verifyCode').textContent = getQueryParam('verifyCode');
var code = getQueryParam('verifyCode');
//生成二维码
if (code && window.QRious) {
  new QRious({
    element: document.getElementById('qrcode'),
    value: code,
    size: 120
  });
}
// 保存二维码按钮
var saveBtn = document.getElementById('save-qrcode-btn');
if (saveBtn) {
  saveBtn.onclick = function() {
    var canvas = document.getElementById('qrcode');
    var url = canvas.toDataURL("image/png");
    var a = document.createElement('a');
    a.href = url;
    a.download = 'verify_code_qr.png';
    a.click();
  };
} 