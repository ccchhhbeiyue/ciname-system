package cn.gok.mapper;

import cn.gok.entity.Admin;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;


@Mapper
public interface AdminMapper {
    @Select("SELECT id, name, account, password FROM admin WHERE account=#{account} LIMIT 1")
    Admin findByAccount(@Param("account") String account);
}
