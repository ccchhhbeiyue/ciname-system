package cn.gok.entity;

import lombok.Data;

@Data
public class User {
    private Integer id;
    private String name;
    private String avatar;
    private String birthday;
    private String gender;
    private String signature;
    private String account;
    private String password;
    //非数据库列，仅登录响应携带
    private String token;
} 