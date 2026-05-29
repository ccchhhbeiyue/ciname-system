package cn.gok.entity;

import lombok.Data;

@Data
public class Goods {
    private Integer id;
    private String name;
    private String image;
    private java.math.BigDecimal price;
    private String description;
    private String type;
    private String size;
}
