package cn.gok.entity;

import lombok.Data;

@Data
public class Admin {
    private Integer id;
    private String name;
    private String account;
    private String password;
    //非数据库字段，仅用作鉴权
    private String token;
} 