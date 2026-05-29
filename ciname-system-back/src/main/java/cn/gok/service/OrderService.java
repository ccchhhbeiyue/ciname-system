package cn.gok.service;

import cn.gok.mapper.OrderMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class OrderService {
    @Autowired
    private OrderMapper orderMapper;

    public String getSeatData(int hallId) {
        return orderMapper.getSeatData(hallId);
    }

    public void buy(int hallId, List<String> seats) {
        //1 更新座位数据
        // 获取原seatData
        String seatData = orderMapper.getSeatData(hallId);
        if (seatData == null) return;
        // 解析seatData，修改对应座位状态为1
        StringBuilder sb = new StringBuilder();
        String[] arr = seatData.split("\\),\\(");
        for (int i = 0; i < arr.length; i++) {
            String item = arr[i].replace("(", "").replace(")", "");
            String[] parts = item.split(",");
            int row = Integer.parseInt(parts[0]);
            int col = Integer.parseInt(parts[1]);
            int status = Integer.parseInt(parts[2]);
            int vip = Integer.parseInt(parts[3]);
            String key = (row-1) + "-" + (col-1);
            if (seats.contains(key)) status = 1;
            sb.append("(").append(row).append(",").append(col).append(",").append(status).append(",").append(vip).append(")");
            if (i != arr.length-1) sb.append(",");
        }
        orderMapper.updateSeatData(hallId, sb.toString());

        //2 添加订单记录
        
    }

    public String getSeatDataByScheduleId(Integer scheduleId) {
        return orderMapper.getSeatDataByScheduleId(scheduleId);
    }

    public void buyByScheduleId(Integer scheduleId, List<String> seats,
                               String orderId,
                               Integer userId,
                               String userName,
                               Integer movieId,
                               String movieName,
                               String scheduleDate,
                               String startTime,
                               String endTime,
                               String seat_str,
                               String verifyCode,
                               String buyTime,
                               Integer order_status,
                               String ciname_name,
                               String hallName) {
        // 获取原seatData
        String seatData = orderMapper.getSeatDataByScheduleId(scheduleId);
        if (seatData == null) return;
        // 解析seatData，修改对应座位状态为1
        StringBuilder sb = new StringBuilder();
        String[] arr = seatData.split("\\),\\(");
        for (int i = 0; i < arr.length; i++) {
            String item = arr[i].replace("(", "").replace(")", "");
            String[] parts = item.split(",");
            int row = Integer.parseInt(parts[0]);
            int col = Integer.parseInt(parts[1]);
            int status = Integer.parseInt(parts[2]);
            int vip = Integer.parseInt(parts[3]);
            String key = (row-1) + "-" + (col-1);
            if (seats.contains(key)) status = 1;
            sb.append("(").append(row).append(",").append(col).append(",").append(status).append(",").append(vip).append(")");
            if (i != arr.length-1) sb.append(",");
        }
        orderMapper.updateSeatDataByScheduleId(scheduleId, sb.toString());
        // 写入订单表
        System.out.println("插入订单参数：" + orderId + "," + userId + "," + userName + "," + movieId + "," + movieName + "," + scheduleDate + "," + startTime + "," + endTime + "," + seat_str + "," + verifyCode + "," + buyTime + "," + order_status + "," + ciname_name + "," + hallName);
        orderMapper.insertOrder(orderId, userId, userName, movieId, movieName, scheduleDate, startTime, endTime, seat_str, verifyCode, buyTime, order_status, ciname_name, hallName);
        System.out.println("插入订单SQL已执行");
    }



    public String getSeatDataByInfo(String cinemaName, String hallName, String startTime, String date) {
        return orderMapper.getSeatDataByInfo(cinemaName, hallName, startTime, date);
    }

    public static String generateVerifyCode() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 14; i++) {
            sb.append((int)(Math.random() * 10));
        }
        return sb.toString();
    }

    public boolean verifyOrder(String verifyCode) {
        return orderMapper.verifyOrder(verifyCode) > 0;
    }

    // 新增：通过影院名和影厅名获取seat_data
    public String getSeatDataByCinemaAndHall(String cinemaName, String hallName) {
        // 这里只取最新一场（如需更精确可加start_time/date参数）
        return orderMapper.getSeatDataByCinemaAndHall(cinemaName, hallName);
    }
    // 新增：通过影院名和影厅名更新seat_data
    public void updateSeatDataByCinemaAndHall(String cinemaName, String hallName, String seatData) {
        orderMapper.updateSeatDataByCinemaAndHall(cinemaName, hallName, seatData);
    }
    
    // 获取用户订单列表
    public List<Map<String, Object>> getUserOrders(Integer userId) {
        return orderMapper.getUserOrders(userId);
    }
    
    // 退票功能
    public Map<String, Object> refundOrder(String orderId) {
        Map<String, Object> result = new java.util.HashMap<>();
        try {
            // 检查订单是否存在且状态允许退票
            Map<String, Object> order = orderMapper.getOrderById(orderId);
            if (order == null) {
                result.put("success", false);
                result.put("message", "订单不存在");
                return result;
            }
            Integer orderStatus = (Integer) order.get("order_status");
            if (orderStatus == null || orderStatus != 0) {
                result.put("success", false);
                result.put("message", "只有未出票的订单才能退票");
                return result;
            }
            // 1. 恢复座位状态
            String cinemaName = (String) order.get("ciname_name");
            String hallName = (String) order.get("hall_name");
            String startTime = (String) order.get("start_time");
            String date = (String) order.get("schedule_date");
            String seatStr = (String) order.get("seat_str");
            if (cinemaName != null && hallName != null && startTime != null && date != null && seatStr != null && !seatStr.isEmpty()) {
                // 解析座位字符串
                java.util.List<String> seats = new java.util.ArrayList<>();
                String[] seatArr = seatStr.split(",");
                for (String s : seatArr) {
                    s = s.replace("排", "-").replace("座", "").trim();
                    // 例：7排04座 -> 6-3
                    String[] rc = s.split("-");
                    if (rc.length == 2) {
                        try {
                            int row = Integer.parseInt(rc[0]) - 1;
                            int col = Integer.parseInt(rc[1]) - 1;
                            seats.add(row + "-" + col);
                        } catch (Exception ignore) {}
                    }
                }
                String seatData = orderMapper.getSeatDataByInfo(cinemaName, hallName, startTime, date);
                if (seatData != null && !seats.isEmpty()) {
                    StringBuilder sb = new StringBuilder();
                    String[] arr = seatData.split("\\),\\(");
                    for (int i = 0; i < arr.length; i++) {
                        String item = arr[i].replace("(", "").replace(")", "");
                        String[] parts = item.split(",");
                        int row = Integer.parseInt(parts[0]);
                        int col = Integer.parseInt(parts[1]);
                        int status = Integer.parseInt(parts[2]);
                        int vip = Integer.parseInt(parts[3]);
                        String key = (row-1) + "-" + (col-1);
                        if (seats.contains(key)) status = 0;
                        sb.append("(").append(row).append(",").append(col).append(",").append(status).append(",").append(vip).append(")");
                        if (i != arr.length-1) sb.append(",");
                    }
                    orderMapper.updateSeatDataByInfo(cinemaName, hallName, startTime, date, sb.toString());
                }
            }
            // 2. 执行退票操作
            int updateResult = orderMapper.refundOrder(orderId);
            if (updateResult > 0) {
                result.put("success", true);
                result.put("message", "退票成功");
            } else {
                result.put("success", false);
                result.put("message", "退票失败");
            }
        } catch (Exception e) {
            result.put("success", false);
            result.put("message", "退票过程中发生错误");
        }
        return result;
    }
} 