package cn.gok.entity;

import lombok.Data;
import java.util.Date;

@Data
public class MovieOrder {
    private String id;
    private Integer userId;
    private String userName;
    private Integer movieId;
    private String movieName;
    private String scheduleDate;
    private String startTime;
    private String endTime;
    private String seat_str;
    private String verifyCode;
    private Date buyTime;
    private Integer status;
    private Date issuing_time;
    private String ciname_name;
    private String hall_name;
    private Date ticketTime;
} 