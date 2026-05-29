package cn.gok.entity;

import lombok.Data;

@Data
public class Hall {
    private Integer id;
    private String name;
    private String seatData;
    private Integer rowCount;
    private Integer colCount;
    /**
     * 影院名称（映射到hall表的cinema_name字段）
     */
    private String cinemaName;
} 