package cn.gok.service;


import cn.gok.exception.BusinessException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_EXT = Set.of("png", "jpg", "jpeg", "gif");
    @Value("${ciname.upload.img-dir}")
    private String imgDir;

    /**
     * 保存一张图片，返回实际落盘的文件名。
     * 校验失败抛 BusinessException，由全局异常处理转成统一响应。
     */
    public String storeImage(MultipartFile file, String filename) {
        // 闸1：空文件
        if (file==null||file.isEmpty()) {
            throw new BusinessException(400,"上传文件不能为空");
        }
        // 闸2：扩展名白名单
        int dot=filename.lastIndexOf(".");
        if(dot<0||dot==filename.length()-1){
            throw new BusinessException(400,"文件名格式错误");
        }
        String ext=filename.substring(dot+1).toLowerCase(Locale.ROOT);
        if (!ALLOWED_EXT.contains(ext)) {
            throw new BusinessException(400,"文件扩展名不在白名单中");
        }
        // 闸3：Content-Type 必须 image/ 开头
        String ct=file.getContentType();
        if (ct==null||!ct.toLowerCase(Locale.ROOT).startsWith("image/")) {
            throw new BusinessException(400,"文件类型不在白名单中");
        }
        // 闸4：文件名净化 + 路径穿越防护 → 得到 target
        Path base= Paths.get(imgDir).toAbsolutePath().normalize();
        Path target=base.resolve(filename).normalize();
        if (!target.startsWith(base)){
            throw new BusinessException(400,"文件名不合法");
        }
        // 闸5：建目录 + 落盘，返回 target.getFileName().toString()
        try {
            Files.createDirectories(base);
            file.transferTo(target);
            return target.getFileName().toString();
        } catch (IOException e) {
            throw new BusinessException(500, "图片上传失败");
        }
    }
}
