package cn.gok.entity;

import lombok.Data;
import java.util.Date;

@Data
public class MoviceComment {
    private Integer id;
    private Integer userId;
    private String userName;
    private Integer movieId;
    private String movieName;
    private String content;
    private Date createTime;

}
