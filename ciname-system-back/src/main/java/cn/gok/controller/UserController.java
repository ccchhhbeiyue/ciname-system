package cn.gok.controller;

import cn.gok.dto.LoginDTO;
import cn.gok.dto.RegisterDTO;
import cn.gok.dto.UpdateUserDTO;
import cn.gok.entity.Result;
import cn.gok.entity.User;
import cn.gok.service.FileStorageService;
import cn.gok.service.UserService;
import io.jsonwebtoken.Claims;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.validation.Valid;

import static cn.gok.constant.AuthConstant.CLAIMS_ATTR;
import static cn.gok.constant.AuthConstant.CLAIM_USER_ID;

@RestController
@RequestMapping("/api/user")
@Slf4j
public class UserController {
    @Autowired
    private UserService userService;
    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping("/login")
    public Result<User> login(@Valid @RequestBody LoginDTO dto) {
        User u = userService.login(dto);
        return Result.success("登录成功", u);
    }

    // 新增：根据userIdf查询用户详细信息
    @GetMapping("/info")
    public Result<User> getUserInfo(@RequestAttribute(CLAIMS_ATTR) Claims claims) {
        Integer userId=((Number)claims.get(CLAIM_USER_ID)).intValue();
        return Result.success("获取用户信息成功", userService.getUserInfo(userId));
    }

    // 新增：更新用户信息
    @PostMapping("/update")
    public Result<String> updateInfo(@Valid @RequestBody UpdateUserDTO dto, @RequestAttribute(CLAIMS_ATTR) Claims claims) {
        Integer userId=((Number)claims.get(CLAIM_USER_ID)).intValue();
        userService.updateInfo(userId,dto);
        return Result.success("更新用户信息成功", null);
    }
    
    // 新增：用户注册接口
    @PostMapping("/register")
    public Result<Void> register(@Valid @RequestBody RegisterDTO dto) {
        userService.register(dto);
        return Result.success("注册成功", null);
    }

    // 用户头像上传接口
    @PostMapping("/uploadAvatar")
    public String uploadAvatar(@RequestParam("file") MultipartFile file, @RequestParam("filename") String filename) {
        String saved = fileStorageService.storeImage(file, filename);
        return "success:" + saved;
    }
} 