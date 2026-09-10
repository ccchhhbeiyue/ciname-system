package cn.gok.entity;

import lombok.Data;

@Data
public class Result<T> {
    private Integer code;
    private String msg;
    private T data;
    public static <T> Result<T> success(String msg, T data){
        Result<T> r = new Result<>();
        r.setCode(200);
        r.setMsg(msg);
        r.setData(data);
        return r;
    }

    public static <T> Result<T> fail(Integer code,String msg){
        //新建响应对象
        Result<T> r = new Result<>();
        //传入错误状态码，比如400、500
        r.setCode(code);
        //传入错误提示文本，如：账号不存在、密码错误
        r.setMsg(msg);
        //失败的时候，不需要给前端返回data，所以不setData，data默认null
        return r;
    }

}
