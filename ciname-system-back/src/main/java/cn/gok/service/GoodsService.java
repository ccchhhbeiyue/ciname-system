package cn.gok.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import cn.gok.mapper.GoodsMapper;
import java.util.List;
import java.util.Map;

@Service
public class GoodsService {
    @Autowired
    private GoodsMapper goodsMapper;
    public List<Map<String, Object>> getGoods(){
        return goodsMapper.getGoods();
    }
}
