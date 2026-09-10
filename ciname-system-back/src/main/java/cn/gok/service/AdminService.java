package cn.gok.service;


import cn.gok.dto.LoginDTO;
import cn.gok.entity.Admin;
import cn.gok.exception.BusinessException;
import cn.gok.mapper.AdminMapper;
import cn.gok.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import static cn.gok.constant.AuthConstant.ROLE_ADMIN;

@Service
public class AdminService {
    @Autowired
    private AdminMapper adminMapper;
    @Autowired
    private JwtUtil jwtUtil;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public Admin login(LoginDTO dto){
        String account=dto.getAccount();
        String password=dto.getPassword();
        Admin admin = adminMapper.findByAccount(account);
        if(admin==null||!encoder.matches(password, admin.getPassword())){
            throw new BusinessException(401,"账号或密码错误");
        }
        admin.setPassword(null);
        admin.setToken(jwtUtil.generateToken(admin.getId(), admin.getName(), ROLE_ADMIN));
        return admin;
    }
}
