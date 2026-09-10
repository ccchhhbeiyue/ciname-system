package cn.gok.dto;
import lombok.Data;

@Data
public class UpdateUserDTO {
    private String name;
    private String avatar;
    private String birthday;
    private String gender;
    private String signature;
}
