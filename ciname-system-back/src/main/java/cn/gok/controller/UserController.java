package cn.gok.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
public class UserController {
    @Autowired
    private JdbcTemplate jdbcTemplate;

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body) {
        String account = body.get("account");
        String password = body.get("password");
        String sql = "SELECT id, name, account FROM user WHERE account=? AND password=? LIMIT 1";
        try {
            return jdbcTemplate.queryForMap(sql, account, password);
        } catch (Exception e) {
            return null;
        }
    }

    // 新增：根据account查询用户详细信息
    @GetMapping("/info")
    public Map<String, Object> getUserInfo(@RequestParam String account) {
        String sql = "SELECT id, name, avatar, birthday, gender, signature, account FROM user WHERE account=? LIMIT 1";
        try {
            return jdbcTemplate.queryForMap(sql, account);
        } catch (Exception e) {
            return null;
        }
    }

    // 新增：更新用户信息
    @PostMapping("/update")
    public String updateUser(@RequestBody Map<String, Object> body) {
        String sql = "UPDATE user SET name=?, avatar=?, birthday=?, gender=?, signature=? WHERE account=?";
        try {
            jdbcTemplate.update(sql,
                body.get("name"),
                body.get("avatar"),
                body.get("birthday"),
                body.get("gender"),
                body.get("signature"),
                body.get("account"));
            return "success";
        } catch (Exception e) {
            return "fail";
        }
    }
    
    // 新增：用户注册接口
    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new java.util.HashMap<>();
        
        try {
            String account = (String) body.get("account");
            String password = (String) body.get("password");
            String name = (String) body.get("name");
            String gender = (String) body.get("gender");
            String birthday = (String) body.get("birthday");
            String signature = (String) body.get("signature");
            
            // 检查账号是否已存在
            String checkSql = "SELECT COUNT(*) FROM user WHERE account=?";
            int count = jdbcTemplate.queryForObject(checkSql, Integer.class, account);
            if (count > 0) {
                result.put("success", false);
                result.put("message", "账号已存在，请使用其他账号");
                return result;
            }
            
            // 插入新用户
            String insertSql = "INSERT INTO user (account, password, name, gender, birthday, signature) VALUES (?, ?, ?, ?, ?, ?)";
            jdbcTemplate.update(insertSql, account, password, name, gender, birthday, signature);
            
            result.put("success", true);
            result.put("message", "注册成功");
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "注册失败：" + e.getMessage());
        }
        
        return result;
    }

    // 用户头像上传接口
    @PostMapping("/uploadAvatar")
    public String uploadAvatar(@RequestParam("file") org.springframework.web.multipart.MultipartFile file, @RequestParam("filename") String filename) {
        String dirPath = "C:/Users/ROG/ciname-system/ciname-system-front/img/";
        String savePath = dirPath + filename;
        try {
            java.io.File dir = new java.io.File(dirPath);
            if (!dir.exists()) dir.mkdirs();
            java.io.File dest = new java.io.File(savePath);
            file.transferTo(dest);
            System.out.println("用户头像已保存到: " + dest.getAbsolutePath());
            return "success:" + filename;
        } catch (Exception e) {
            e.printStackTrace();
            return "fail: " + e.getMessage();
        }
    }
} 