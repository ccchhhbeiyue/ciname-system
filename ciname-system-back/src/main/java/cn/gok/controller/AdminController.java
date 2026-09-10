package cn.gok.controller;

import cn.gok.dto.LoginDTO;
import cn.gok.entity.Admin;
import cn.gok.entity.Result;
import cn.gok.service.AdminService;
import cn.gok.service.FileStorageService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.validation.Valid;

@RestController
@RequestMapping("/api/admin")
@Slf4j
public class AdminController {

    @Autowired
    private AdminService adminService;
    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping("/login")
    public Result<Admin> login(@Valid @RequestBody LoginDTO dto) {
        return Result.success("登录成功", adminService.login(dto));
    }

    // 图片上传接口
    @PostMapping("/uploadPoster")
    public String uploadPoster(@RequestParam("file") MultipartFile file, @RequestParam("filename") String filename) {
        fileStorageService.storeImage(file, filename);
        return "success";
    }

} 