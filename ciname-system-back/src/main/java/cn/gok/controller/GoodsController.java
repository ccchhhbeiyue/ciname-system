package cn.gok.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class GoodsController {
    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/goods")
    public List<Map<String, Object>> getGoods() {
        String sql = "SELECT * FROM goods";
        return jdbcTemplate.queryForList(sql);
    }
} 