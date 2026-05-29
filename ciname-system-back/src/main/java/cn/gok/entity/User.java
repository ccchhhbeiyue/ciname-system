package cn.gok.entity;

import lombok.Data;
import java.util.Date;

@Data
public class User {
    private Integer id;
    private String name;
    private String avatar;
    private Date birthday;
    private String gender;
    private String signature;
    private String account;
    private String password;
} 