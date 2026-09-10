package cn.gok.util;

import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import io.jsonwebtoken.Jwts;
import javax.crypto.spec.SecretKeySpec;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import static cn.gok.constant.AuthConstant.*;

@Component
public class JwtUtil {
    @Value("${jwt.secret}")
    private String secret;
    @Value("${jwt.expirehours}")
    private Integer expireHours;

    /**
     * 生成token
     * @param userId 用户ID
     * @param name 用户名
     * @param role 角色
     * @return
     */
    public String generateToken(Integer userId,String name,String role){
        SecretKey secretKey = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
        Date now=new Date(); //签发时间
        Date expireDate=new Date(now.getTime()+expireHours*60*60*1000); //失效时间
        Map<String,Object> claims=new HashMap<>();
        claims.put(CLAIM_USER_ID,userId);
        claims.put(CLAIM_NAME,name);
        claims.put(CLAIM_ROLE,role);
        return Jwts.builder()
                .setHeaderParam("typ", "JWT")
                .setClaims(claims)//数据
                .setIssuedAt(now)
                .setExpiration(expireDate)
                .signWith(secretKey)
                .compact();
    }
    /**
     * 验证token
     * @param token
     * @return
     */
    public Claims parseToken(String token){
        return Jwts.parser()
                .setSigningKey(new SecretKeySpec(secret.getBytes(), "HmacSHA256"))
                .parseClaimsJws(token)
                .getBody();
    }
}
