package cn.gok.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebMvcConfig implements WebMvcConfigurer {
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // 静态资源映射：/video/** 映射到本地 video 目录
        registry.addResourceHandler("/video/**")
                .addResourceLocations("file:C:/Users/君月离/Desktop/ciname-system/ciname-system-front/video/");
    }
} 