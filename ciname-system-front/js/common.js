$.ajaxSetup({
    beforeSend: function (xhr) {
        var token = localStorage.getItem("token");
        if(token){
            xhr.setRequestHeader("Authorization", "Bearer " + token);
        }
    }
})
$(document).ajaxSuccess(function (event, xhr, settings) {
    const url = settings.url;
    // 如果请求地址包含 /login 或者 /register →直接退出，不处理401
    if(url.indexOf('/login') !== -1 || url.indexOf('/register') !== -1){
        return;
    }
    var res = xhr.responseJSON;
    if(res&&res.code===401){
        localStorage.removeItem("token");
        window.location.href = "login.html";
    }
})