package cn.gok.interceptor;

import cn.gok.entity.Result;
import cn.gok.util.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import static cn.gok.constant.AuthConstant.CLAIMS_ATTR;

@Component
public class LoginInterceptor implements HandlerInterceptor {
    //json序列化的工具，把java对象转成json格式的数据，可以相互转换
    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    @Autowired
    private JwtUtil jwtUtil;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if("OPTIONS".equalsIgnoreCase(request.getMethod())){
            return true;
        }
        //取出请求头
        String authorization = request.getHeader("Authorization");
        //判断有没有以及格式对不对，不对的话返回错误
        if(authorization==null||!authorization.startsWith("Bearer ")){
            response.setContentType("application/json;charset=UTF-8");
            String json=OBJECT_MAPPER.writeValueAsString(Result.fail(401,"未登录或登录已过期"));
            response.getWriter().write(json);
            return false;
        }
        //截取纯净的token，进行解析
        String token=authorization.substring(7);
        try{
            //解析token
            Claims claims = jwtUtil.parseToken(token);
            //放进对象里，别的地方可以看到，例如下一步的权限校验，不用再一次判断登录
            request.setAttribute(CLAIMS_ATTR,claims);
            return true;
        }catch(Exception e){
            response.setContentType("application/json;charset=UTF-8");
            String json=OBJECT_MAPPER.writeValueAsString(Result.fail(401,"未登录或登录已过期"));
            response.getWriter().write(json);
            return false;
        }
    }
}
