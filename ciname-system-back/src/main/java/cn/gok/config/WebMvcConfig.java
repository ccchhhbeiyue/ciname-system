package cn.gok.config;

import cn.gok.interceptor.AdminInterceptor;
import cn.gok.interceptor.LoginInterceptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {

    @Autowired
    private LoginInterceptor loginInterceptor;
    @Autowired
    private AdminInterceptor adminInterceptor;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 静态资源映射：/video/** 映射到本地 video 目录
        registry.addResourceHandler("/video/**")
                .addResourceLocations("file:C:/Users/君月离/Desktop/ciname-system/ciname-system-front/video/");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        //登录拦截窗口
        registry.addInterceptor(loginInterceptor)
                .addPathPatterns("/api/user/**")
                .addPathPatterns("/api/order/**")
                .addPathPatterns("/api/movie/comment/add")
                .addPathPatterns("/api/admin/**")
                .addPathPatterns("/api/movie/add")
                .addPathPatterns("/api/schedule/**")
                .excludePathPatterns("/api/user/login")
                .excludePathPatterns("/api/user/register")
                .excludePathPatterns("/api/admin/login");
        //管理员拦截窗口
        registry.addInterceptor(adminInterceptor)
                .addPathPatterns("/api/admin/**")
                .addPathPatterns("/api/movie/add")
                .addPathPatterns("/api/schedule/**")
                .excludePathPatterns("/api/admin/login");
    }
}