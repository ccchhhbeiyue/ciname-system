package cn.gok.service;

import cn.gok.dto.OrderSubmitDTO;
import cn.gok.entity.Seat;
import cn.gok.exception.BusinessException;
import cn.gok.mapper.OrderMapper;
import cn.gok.mapper.SeatMapper;
import cn.gok.util.SeatDataParser;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class OrderService {
    @Autowired
    private OrderMapper orderMapper;
    @Autowired
    private SeatMapper seatMapper;
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    //预防死锁的锁顺序
    private static final Comparator<SeatPos> SEAT_ORDER = Comparator.comparingInt(SeatPos::rowNo).thenComparingInt(SeatPos::colNo);

    @Transactional
    public String createOrder(OrderSubmitDTO dto,Integer userId,String userName){
        // ① 排片是否存在：改从 seat 表判断（seat 表有行 = 排片已初始化）
        List<Seat> seats = seatMapper.findByScheduleId(dto.getScheduleId());
        if(seats == null || seats.isEmpty()){
            throw new BusinessException(404, "排片不存在");
        }
        // ② 把前端的 0-based seatKey 解析成 1-based 的 (rowNo, colNo)，并排序
        List<SeatPos> positions = new ArrayList<>(dto.getSeats().size());
        for (String key : dto.getSeats()) {
            positions.add(SeatPos.fromSeatKey(key));
        }
        // 统一锁顺序：所有并发请求都以相同顺序申请行锁，破坏死锁的"循环等待"必要条件
        positions.sort(SEAT_ORDER);
        for (SeatPos pos : positions) {
            int rows = seatMapper.occupySeat(dto.getScheduleId(), pos.rowNo(), pos.colNo());
            if (rows == 0) {
                throw new BusinessException(409,
                        pos.rowNo() + "排" + pos.colNo() + "座已被他人选中，请重新选座");
            }
        }
        String orderId=generateOrderId();
        String verifyCode = generateVerifyCode();
        String buyTime = LocalDateTime.now().format(TIME_FMT);
        int orderStatus = 0;
        orderMapper.insertOrder(orderId, userId, userName, dto.getMovieId(), dto.getMovieName(),
                dto.getScheduleDate(), dto.getStartTime(), dto.getEndTime(), dto.getSeatStr(),
                verifyCode, buyTime, orderStatus, dto.getCinemaName(), dto.getHallName());
        return verifyCode;
    }

    /**
     * 座位坐标，1-based，与 seat 表的 row_no / col_no 完全一致。
     *
     * <p>三个坐标系（前端 0-based 的 "6-3"、票面 1-based 的 "7排04座"、数据库 1-based 的 row_no/col_no）
     * 的转换全部收敛到下面两个静态工厂方法里。加不加 1 的区别在同一屏内可见，
     * 不会再散落到 createOrder 和 refundOrder 各处。
     */
    private record SeatPos(int rowNo, int colNo) {

        /** 前端 seatKey 是 0-based 的 "row-col"，入库要 +1 */
        static SeatPos fromSeatKey(String seatKey) {
            String[] p = seatKey.split("-");
            if (p.length != 2) {
                throw new BusinessException(400, "座位参数格式错误: " + seatKey);
            }
            try {
                return new SeatPos(Integer.parseInt(p[0]) + 1, Integer.parseInt(p[1]) + 1);
            } catch (NumberFormatException e) {
                throw new BusinessException(400, "座位参数格式错误: " + seatKey);
            }
        }

        /** 订单 seat_str 的单项是 1-based 的 "7排04座"，直接取数字，不加 1 */
        static SeatPos fromSeatStr(String oneSeat) {
            String s = oneSeat.replace("排", "-").replace("座", "").trim();
            String[] p = s.split("-");
            if (p.length != 2) {
                throw new BusinessException(500, "订单座位串格式异常: " + oneSeat);
            }
            try {
                return new SeatPos(Integer.parseInt(p[0]), Integer.parseInt(p[1]));
            } catch (NumberFormatException e) {
                throw new BusinessException(500, "订单座位串格式异常: " + oneSeat);
            }
        }
    }

    private String generateOrderId() {
        return "OD" + System.currentTimeMillis() + String.format("%04d", RANDOM.nextInt(10000));
    }

    /** 座位图：从 seat 表读实时状态，拼回原字符串格式（前端 seat.js 的解析逻辑无需改动） */
    public String getSeatMap(Integer scheduleId) {
        return SeatDataParser.format(seatMapper.findByScheduleId(scheduleId));
    }

    public String getSeatMapByInfo(String cinemaName, String hallName, String startTime, String date) {
        Integer scheduleId = orderMapper.findScheduleIdByInfo(cinemaName, hallName, startTime, date);
        if (scheduleId == null) {
            return "";
        }
        return getSeatMap(scheduleId);
    }

    private static String generateVerifyCode() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 14; i++) {
            sb.append(RANDOM.nextInt(10));
        }
        return sb.toString();
    }

    public boolean verifyOrder(String verifyCode) {
        return orderMapper.verifyOrder(verifyCode) > 0;
    }
    public List<Map<String, Object>> getUserOrders(Integer userId) {
        return orderMapper.getUserOrders(userId);
    }

    @Transactional
    public void refundOrder(String orderId,Integer userId) {
        try {
            // 1. 订单是否存在，且属于当前用户
            Map<String, Object> order = orderMapper.getOrderById(orderId);
            if (order == null) {
                throw new BusinessException(404, "订单不存在");
            }
            // user_id 从 Map 取出时类型由数据库列决定（int→Integer，bigint→Long），
            // 用 Number 收口再取 intValue()，避免 Long.equals(Integer) 恒 false 的陷阱
            Number ownerId = (Number) order.get("user_id");
            if (ownerId == null || ownerId.intValue() != userId.intValue()) {
                throw new BusinessException(403, "无权限退票");
            }
            int rows = orderMapper.refundOrder(orderId);
            if (rows == 0) {
                throw new BusinessException(409, "订单已退票或已出票，无法退票");
            }

            // 2. 恢复座位状态
            String cinemaName = (String) order.get("ciname_name");
            String hallName   = (String) order.get("hall_name");
            String startTime  = (String) order.get("start_time");
            String date       = (String) order.get("schedule_date");
            String seatStr    = (String) order.get("seat_str");

            Integer scheduleId = orderMapper.findScheduleIdByInfo(cinemaName, hallName, startTime, date);
            if (scheduleId == null) {
                // 找不到排片就没法释放座位。这时必须抛异常——
                // 否则订单已改成"已退票"但座位还锁着，就是你刚踩的那个坑
                throw new BusinessException(500, "找不到订单对应的排片，座位无法释放");
            }

            List<SeatPos> releasing = new ArrayList<>();
            for (String one : seatStr.split(",")) {
                releasing.add(SeatPos.fromSeatStr(one));      // 1-based，不 +1
            }
            releasing.sort(SEAT_ORDER);                        // 与占座同一把尺子
            for (SeatPos pos : releasing) {
                int released = seatMapper.releaseSeat(scheduleId, pos.rowNo(), pos.colNo());
                if (released == 0) {
                    log.warn("退票时座位未能释放，orderId={}, scheduleId={}, seat={}排{}座",
                            orderId, scheduleId, pos.rowNo(), pos.colNo());
                }
            }
        } catch (BusinessException e) {
            log.warn("退票被拒绝，orderId={}, userId={}, 原因={}", orderId, userId, e.getMessage());
            throw e;                                        // ← 原样抛出，事务回滚
        } catch (Exception e) {
            // 意外故障：需要人介入 → error + 完整堆栈
            log.error("退票失败，orderId={}, userId={}", orderId, userId, e);
            throw new BusinessException(500, "退票失败，请联系管理员");   // ← 包装后抛出
        }
    }
} 