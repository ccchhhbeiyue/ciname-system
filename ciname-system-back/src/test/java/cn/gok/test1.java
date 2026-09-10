package cn.gok;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class test1 {

    @Test
    public void test(){
        System.out.println(new BCryptPasswordEncoder().encode("admin123"));
    }
}
