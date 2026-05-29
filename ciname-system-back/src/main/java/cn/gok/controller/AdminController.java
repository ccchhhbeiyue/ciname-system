package cn.gok.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private cn.gok.service.OrderService orderService;

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body) {
        String account = body.get("account");
        String password = body.get("password");
        String sql = "SELECT id, name, account FROM admin WHERE account=? AND password=? LIMIT 1";
        try {
            return jdbcTemplate.queryForMap(sql, account, password);
        } catch (Exception e) {
            return null;
        }
    }

    // 图片上传接口
    @PostMapping("/uploadPoster")
    public String uploadPoster(@RequestParam("file") MultipartFile file, @RequestParam("filename") String filename) {
        // 你的前端img目录绝对路径
        String dirPath = "C:/Users/ROG/ciname-system/ciname-system-front/img/";
        String savePath = dirPath + filename;
        try {
            File dir = new File(dirPath);
            if (!dir.exists()) dir.mkdirs();
            File dest = new File(savePath);
            file.transferTo(dest);
            System.out.println("图片已保存到: " + dest.getAbsolutePath());
            return "success";
        } catch (Exception e) {
            e.printStackTrace();
            return "fail: " + e.getMessage();
        }
    }

    // 获取影院列表
    @GetMapping("/cinemas")
    public java.util.List<java.util.Map<String, Object>> getCinemas() {
        String sql = "SELECT DISTINCT cinema_name AS name FROM movie_schedule";
        return jdbcTemplate.queryForList(sql);
    }

    // 获取影厅列表
    @GetMapping("/halls")
    public java.util.List<java.util.Map<String, Object>> getHalls(@RequestParam String cinemaName) {
        String sql = "SELECT DISTINCT hall_name AS name FROM movie_schedule WHERE cinema_name = ?";
        return jdbcTemplate.queryForList(sql, cinemaName);
    }

    // // 获取情侣座
    // @GetMapping("/get-couple-seats")
    // public Map<String, Object> getCoupleSeats(String cinemaName, String hallName) {
    //     String seatData = orderService.getSeatDataByCinemaAndHall(cinemaName, hallName);
    //     java.util.List<String> coupleSeats = new java.util.ArrayList<>();
    //     if (seatData != null) {
    //         String[] arr = seatData.split("\\),\\(");
    //         for (String item : arr) {
    //             String[] parts = item.replace("(", "").replace(")", "").split(",");
    //             int row = Integer.parseInt(parts[0]);
    //             int col = Integer.parseInt(parts[1]);
    //             int type = Integer.parseInt(parts[3]);
    //             if (type == 2) {
    //                 coupleSeats.add((row-1) + "-" + (col-1));
    //             }
    //         }
    //     }
    //     java.util.Map<String, Object> result = new java.util.HashMap<>();
    //     result.put("coupleSeats", coupleSeats);
    //     result.put("seatData", seatData);
    //     return result;
    // }

    // 设置情侣座
    // @PostMapping("/set-couple-seats")
    // public String setCoupleSeats(@RequestBody Map<String, Object> body) {
    //     String cinemaName = (String) body.get("cinemaName");
    //     String hallName = (String) body.get("hallName");
    //     java.util.List<String> coupleSeats = (java.util.List<String>) body.get("coupleSeats");
    //     String seatData = orderService.getSeatDataByCinemaAndHall(cinemaName, hallName);
    //     if (seatData == null) return "fail";
    //     String[] arr = seatData.split("\\),\\(");
    //     StringBuilder sb = new StringBuilder();
    //     for (int i = 0; i < arr.length; i++) {
    //         String item = arr[i].replace("(", "").replace(")", "");
    //         String[] parts = item.split(",");
    //         int row = Integer.parseInt(parts[0]);
    //         int col = Integer.parseInt(parts[1]);
    //         int status = Integer.parseInt(parts[2]);
    //         int type = Integer.parseInt(parts[3]);
    //         String key = (row-1) + "-" + (col-1);
    //         if (coupleSeats.contains(key)) {
    //             type = 2;
    //         } else if (type == 2) {
    //             type = 0;
    //         }
    //         sb.append("(").append(row).append(",").append(col).append(",").append(status).append(",").append(type).append(")");
    //         if (i != arr.length-1) sb.append(",");
    //     }
    //     orderService.updateSeatDataByCinemaAndHall(cinemaName, hallName, sb.toString());
    //     return "success";
    // }
} 