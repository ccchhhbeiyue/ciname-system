package cn.gok.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Date;

@Data
public class Movie {
    private Integer id;
    private String name;
    private String category;
    private Integer region;
    private Integer duration;
    private String premiereTime;
    private String director;
    private String actors;
    private String description;
    private String image;
    private String fragment;
    private BigDecimal score;
    private Date scheduleStart;
    private Date scheduleEnd;
    private BigDecimal boxOffice;
} 