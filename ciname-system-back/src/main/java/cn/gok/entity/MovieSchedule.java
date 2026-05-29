package cn.gok.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.util.Date;

@Data
public class MovieSchedule {
    private Integer id;
    private Integer movieId;
    private Integer hallId;
    private String hallName;
    private String startTime;
    private String endTime;
    private BigDecimal price;
    private Date date;
    private String seatData; // 新增：座位数据，对应seat_data字段
    private String cinemaName; // 新增：影院名称
    private String movieTheater; // 新增：影厅类型
} 