package cn.gok.controller;

import cn.gok.dto.OrderSubmitDTO;
import cn.gok.service.OrderService;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static cn.gok.constant.AuthConstant.*;

@RestController
@RequestMapping("/api/order")
public class OrderController {
    @Autowired
    private OrderService orderService;

    @GetMapping("/drawseat")
    public String drawSeat(@RequestParam(required = false) Integer scheduleId,
                           @RequestParam(required = false) String cinemaName,
                           @RequestParam(required = false) String hallName,
                           @RequestParam(required = false) String startTime,
                           @RequestParam(required = false) String date) {
        if (scheduleId != null) {
            return orderService.getSeatMap(scheduleId);
        } else if (cinemaName != null && hallName != null && startTime != null && date != null) {
            return orderService.getSeatMapByInfo(cinemaName, hallName, startTime, date);
        } else {
            return "";
        }
    }

    @PostMapping("/submit")
    public Map<String, Object> submitOrder(@Valid @RequestBody OrderSubmitDTO dto,
                                           @RequestAttribute(CLAIMS_ATTR) Claims claims) {
        Integer userId = ((Number) claims.get(CLAIM_USER_ID)).intValue();
        String userName = (String) claims.get(CLAIM_NAME);
        String verifyCode = orderService.createOrder(dto, userId, userName);

        Map<String, Object> result = new HashMap<>();
        result.put("verifyCode", verifyCode);
        result.put("success", true);
        return result;
    }

    @PostMapping("/verify")
    public Map<String, Object> verifyOrder(@RequestBody Map<String, Object> body) {
        String verifyCode = body.get("verifyCode") != null ? body.get("verifyCode").toString() : "";
        boolean success = orderService.verifyOrder(verifyCode);
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        return result;
    }
    
    @GetMapping("/user")
    public List<Map<String, Object>> getUserOrders(@RequestAttribute(CLAIMS_ATTR) Claims claims) {
        Integer userId = ((Number)claims.get(CLAIM_USER_ID)).intValue();
        return orderService.getUserOrders(userId);
    }
    
    @PostMapping("/refund")
    public Map<String, Object> refundOrder(@RequestBody Map<String, Object> body, @RequestAttribute(CLAIMS_ATTR) Claims claims) {
        Integer userId=((Number)claims.get(CLAIM_USER_ID)).intValue();
        String orderId = body.get("orderId") != null ? body.get("orderId").toString() : "";
        orderService.refundOrder(orderId,userId);
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "退票成功");
        return result;
    }
} 