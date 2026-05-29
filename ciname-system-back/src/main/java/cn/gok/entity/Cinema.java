package cn.gok.entity;

import lombok.Data;

@Data
public class Cinema {
    private Integer id;
    private String name;
    private String service;
    private String image;
    private String phone;
    private java.math.BigDecimal longitude;
    private java.math.BigDecimal latitude;
} 