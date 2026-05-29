package cn.gok.controller;

import cn.gok.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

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
            return orderService.getSeatDataByScheduleId(scheduleId);
        } else if (cinemaName != null && hallName != null && startTime != null && date != null) {
            return orderService.getSeatDataByInfo(cinemaName, hallName, startTime, date);
        } else {
            return null;
        }
    }

    @PostMapping("/submit")
    public Map<String, Object> submitOrder(@RequestBody Map<String, Object> body) {
        Integer scheduleId = body.get("scheduleId") != null ? Integer.parseInt(body.get("scheduleId").toString()) : 0;
        List<String> seats = (List<String>) body.get("seats");
        String orderId = body.get("orderId") != null ? body.get("orderId").toString() : "";
        Integer userId = body.get("userId") != null ? Integer.parseInt(body.get("userId").toString()) : 0;
        String userName = body.get("userName") != null ? body.get("userName").toString() : "";
        Integer movieId = body.get("movieId") != null ? Integer.parseInt(body.get("movieId").toString()) : 0;
        String movieName = body.get("movieName") != null ? body.get("movieName").toString() : "";
        String scheduleDate = body.get("scheduleDate") != null ? body.get("scheduleDate").toString() : "";
        String startTime = body.get("startTime") != null ? body.get("startTime").toString() : "";
        String endTime = body.get("endTime") != null ? body.get("endTime").toString() : "";
        String seat_str = body.get("seat_str") != null ? body.get("seat_str").toString() : "";
        String verifyCode = body.get("verifyCode") != null ? body.get("verifyCode").toString() : "";
        String buyTime = body.get("buyTime") != null ? body.get("buyTime").toString() : "";
        Integer order_status = body.get("order_status") != null ? Integer.parseInt(body.get("order_status").toString()) : 0;
        String ciname_name = body.get("ciname_name") != null ? body.get("ciname_name").toString() : "";
        String hallName = body.get("hallName") != null ? body.get("hallName").toString() : "";

        if (verifyCode == null || verifyCode.isEmpty()) {
            verifyCode = OrderService.generateVerifyCode();
        }
        orderService.buyByScheduleId(scheduleId, seats, orderId, userId, userName, movieId, movieName, scheduleDate, startTime, endTime, seat_str, verifyCode, buyTime, order_status, ciname_name, hallName);
        Map<String, Object> result = new java.util.HashMap<>();
        result.put("verifyCode", verifyCode);
        result.put("success", true);
        return result;
    }

    @PostMapping("/verify")
    public Map<String, Object> verifyOrder(@RequestBody Map<String, Object> body) {
        String verifyCode = body.get("verifyCode") != null ? body.get("verifyCode").toString() : "";
        boolean success = orderService.verifyOrder(verifyCode);
        Map<String, Object> result = new java.util.HashMap<>();
        result.put("success", success);
        return result;
    }
    
    @GetMapping("/user/{userId}")
    public List<Map<String, Object>> getUserOrders(@PathVariable Integer userId) {
        return orderService.getUserOrders(userId);
    }
    
    @PostMapping("/refund")
    public Map<String, Object> refundOrder(@RequestBody Map<String, Object> body) {
        String orderId = body.get("orderId") != null ? body.get("orderId").toString() : "";
        Map<String, Object> result = orderService.refundOrder(orderId);
        return result;
    }
} 