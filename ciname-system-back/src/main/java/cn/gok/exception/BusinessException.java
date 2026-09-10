package cn.gok.exception;

import lombok.Getter;

@Getter
public class BusinessException extends RuntimeException{
    private final Integer code;

    public BusinessException(Integer code, String msg) {
        //传给父类
        super(msg);
        //获取状态码
        this.code = code;
    }
}
