package cn.gok.entity;

import lombok.Data;

@Data
public class Seat {
    private Integer id;
    private Integer scheduleId;
    private Integer rowNo;
    private Integer colNo;
    private Integer status;
    private Integer seatType;
}
