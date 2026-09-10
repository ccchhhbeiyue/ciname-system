package cn.gok.interceptor;

import cn.gok.entity.Result;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

import static cn.gok.constant.AuthConstant.*;

@Component
public class AdminInterceptor implements HandlerInterceptor {
    //json序列化的工具，把java对象转成json格式的数据，可以相互转换
    private static final ObjectMapper OBJECT_MAPPER=new ObjectMapper();

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if("OPTIONS".equalsIgnoreCase(request.getMethod())){
            return true;
        }
        //获取请求头中的token，从上一个登录拦截器里面拿，不用在解析一次
        Claims claims = (Claims) request.getAttribute(CLAIMS_ATTR);
        if(claims==null){
            response.setContentType("application/json;charset=UTF-8");
            String json=OBJECT_MAPPER.writeValueAsString(Result.fail(401,"未登录或登录已过期"));
            response.getWriter().write(json);
            return false;
        }
        //获取role字段
        String role = (String) claims.get(CLAIM_ROLE);
        if (!role.equals(ROLE_ADMIN)) {
            response.setContentType("application/json;charset=UTF-8");
            String json=OBJECT_MAPPER.writeValueAsString(Result.fail(403,"无管理员权限"));
            response.getWriter().write(json);
            return false;
        }
        return true;
    }
}
