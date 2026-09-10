package cn.gok.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

@Data
public class RegisterDTO {
    @NotBlank(message = "账号不能为空")
    private String account;

    @NotBlank(message = "密码不能为空")
    @Size(min=6,max=20,message="密码长度在6到20个字符之间")
    private String password;

    @NotBlank(message = "姓名不能为空")
    private String name;

    private String gender;
    private String birthday;
    private String signature;
}
