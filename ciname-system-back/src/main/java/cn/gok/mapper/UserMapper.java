package cn.gok.mapper;

import cn.gok.entity.User;
import org.apache.ibatis.annotations.*;

@Mapper
public interface UserMapper {

    @Select("SELECT * FROM user WHERE account=#{account} LIMIT 1")
    User findByAccount(@Param("account") String account);

    @Select("SELECT * FROM user WHERE id=#{id} LIMIT 1")
    User findById(@Param("id") Integer id);

    @Select("SELECT COUNT(*) FROM user WHERE account=#{account}")
    int countByAccount(@Param("account") String account);

    @Insert(
            "INSERT INTO user (name, avatar, birthday, gender, signature, account, password) " +
            "VALUES (#{name}, #{avatar}, #{birthday}, #{gender}, #{signature}, #{account}, #{password})"
    )
    void insert(User user);

    @Update("UPDATE user SET name=#{name}, avatar=#{avatar}, birthday=#{birthday}, gender=#{gender}, signature=#{signature} WHERE id=#{id}")
    void updateInfo(User user);
}