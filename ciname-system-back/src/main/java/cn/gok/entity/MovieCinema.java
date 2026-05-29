package cn.gok.entity;

import lombok.Data;
import java.math.BigDecimal;

@Data
public class MovieCinema {
    private Integer id;
    private Integer movieId;
    private String movieName;
    private String cinemaName;
    private BigDecimal basePrice;
    private BigDecimal hallExtra;
    private BigDecimal vipExtra;
} 