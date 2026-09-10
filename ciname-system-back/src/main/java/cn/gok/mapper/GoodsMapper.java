package cn.gok.mapper;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface GoodsMapper {
    @Select("SELECT * FROM goods")
    List<Map<String, Object>> getGoods();
}
