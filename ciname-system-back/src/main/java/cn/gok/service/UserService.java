package cn.gok.service;

import cn.gok.dto.LoginDTO;
import cn.gok.dto.RegisterDTO;
import cn.gok.dto.UpdateUserDTO;
import cn.gok.entity.User;
import cn.gok.exception.BusinessException;
import cn.gok.mapper.UserMapper;
import cn.gok.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import static cn.gok.constant.AuthConstant.ROLE_USER;


@Service
public class UserService {
    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserMapper userMapper;
    private final BCryptPasswordEncoder encoder=new BCryptPasswordEncoder();

    public User login(LoginDTO dto) {
        String account = dto.getAccount();
        String password = dto.getPassword();
        User user = userMapper.findByAccount(account);
        if(user==null){
            throw new BusinessException(401,"账号或密码错误");
        }
        if(encoder.matches(password,user.getPassword())){
            user.setPassword(null);
            //位置挪动，以前在密码之后，现在挪到密码校验之后，如果密码出错就不会弄这个
            user.setToken(jwtUtil.generateToken(user.getId(),user.getName(),ROLE_USER));
            return user;
        }else{
            throw new BusinessException(401,"账号或密码错误");
        }
    }

    public void register(RegisterDTO dto) {
        String account = dto.getAccount();
        String password = dto.getPassword();
        String name = dto.getName();
        String gender = dto.getGender();
        String birthday = dto.getBirthday();
        String signature = dto.getSignature();
        // 检查账号是否已存在
        int count=userMapper.countByAccount(account);
        if (count > 0) {
            throw new BusinessException(400, "账号已存在，请使用其他账号");
        }
        //对密码进行加密
        password = encoder.encode(password);
        User user = new User();
        user.setName(name);
        user.setGender(gender);
        user.setBirthday(birthday);
        user.setSignature(signature);
        user.setAccount(account);
        user.setPassword(password);
        // 插入新用户
        userMapper.insert(user);
    }

    public User getUserInfo(Integer userId) {
        User user = userMapper.findById(userId);
        if(user==null){
            throw new BusinessException(404, "用户不存在");
        }
        user.setPassword(null);
        return user;
    }

    public void updateInfo(Integer userId, UpdateUserDTO dto){
        User user = userMapper.findById(userId);
        if(user==null){
            throw new BusinessException(404, "用户不存在");
        }
        if (dto.getName() != null) {
            if (dto.getName().isBlank()) throw new BusinessException(400, "用户名不能为空");
            user.setName(dto.getName());
        }
        if(dto.getAvatar()!=null) user.setAvatar(dto.getAvatar());
        if(dto.getBirthday()!=null) user.setBirthday(dto.getBirthday());
        if(dto.getGender()!=null) user.setGender(dto.getGender());
        if(dto.getSignature()!=null) user.setSignature(dto.getSignature());
        user.setPassword(null);
        userMapper.updateInfo(user);
    }
}
