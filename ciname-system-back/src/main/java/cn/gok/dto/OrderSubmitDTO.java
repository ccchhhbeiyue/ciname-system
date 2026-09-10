package cn.gok.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import javax.validation.constraints.NotEmpty;
import javax.validation.constraints.NotNull;
import java.util.List;

@Data
public class OrderSubmitDTO {
    @NotNull(message = "排片ID不能为空")
    private Integer scheduleId;
    @NotEmpty(message = "请至少选择一个座位")
    private List<String> seats;
    @NotNull private Integer movieId;
    private String movieName;
    private String scheduleDate;
    private String startTime;
    private String endTime;
    @JsonProperty("seat_str")
    private String seatStr;
    @JsonProperty("ciname_name")
    private String cinemaName;
    private String hallName;
}
