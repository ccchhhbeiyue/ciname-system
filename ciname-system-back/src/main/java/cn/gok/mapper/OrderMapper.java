package cn.gok.mapper;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;
import org.apache.ibatis.annotations.Insert;

import java.util.List;
import java.util.Map;

@Mapper
public interface OrderMapper {
    @Select("SELECT seat_data FROM hall WHERE id = #{hallId}")
    String getSeatData(@Param("hallId") int hallId);

    @Update("UPDATE hall SET seat_data = #{seatData} WHERE id = #{hallId}")
    void updateSeatData(@Param("hallId") int hallId, @Param("seatData") String seatData);

    // 新增：针对movie_schedule表
    @Select("SELECT seat_data FROM movie_schedule WHERE id = #{scheduleId}")
    String getSeatDataByScheduleId(@Param("scheduleId") Integer scheduleId);

    @Update("UPDATE movie_schedule SET seat_data = #{seatData} WHERE id = #{scheduleId}")
    void updateSeatDataByScheduleId(@Param("scheduleId") Integer scheduleId, @Param("seatData") String seatData);

    @Select("SELECT seat_data FROM movie_schedule WHERE cinema_name = #{cinemaName} AND hall_name = #{hallName} AND start_time = #{startTime} AND date = #{date}")
    String getSeatDataByInfo(@Param("cinemaName") String cinemaName, @Param("hallName") String hallName, @Param("startTime") String startTime, @Param("date") String date);

    @Insert("INSERT INTO movie_order (id, user_id, user_name, movie_id, movie_name, schedule_date, start_time, end_time, seat_str, verify_code, buy_time, order_status, ciname_name, hall_name) " +
            "VALUES (#{orderId}, #{userId}, #{userName}, #{movieId}, #{movieName}, #{scheduleDate}, #{startTime}, #{endTime}, #{seat_str}, #{verifyCode}, #{buyTime}, #{order_status}, #{ciname_name}, #{hallName})")
    void insertOrder(
        @Param("orderId") String orderId,
        @Param("userId") Integer userId,
        @Param("userName") String userName,
        @Param("movieId") Integer movieId,
        @Param("movieName") String movieName,
        @Param("scheduleDate") String scheduleDate,
        @Param("startTime") String startTime,
        @Param("endTime") String endTime,
        @Param("seat_str") String seat_str,
        @Param("verifyCode") String verifyCode,
        @Param("buyTime") String buyTime,
        @Param("order_status") Integer order_status,
        @Param("ciname_name") String ciname_name,
        @Param("hallName") String hallName
    );

    @Update("UPDATE movie_order SET order_status = 1, issuing_time = NOW() WHERE verify_code = #{verifyCode} AND order_status = 0")
    int verifyOrder(@Param("verifyCode") String verifyCode);

    // 新增：通过影院名和影厅名获取seat_data
    @Select("SELECT seat_data FROM movie_schedule WHERE cinema_name = #{cinemaName} AND hall_name = #{hallName} LIMIT 1")
    String getSeatDataByCinemaAndHall(@Param("cinemaName") String cinemaName, @Param("hallName") String hallName);

    // 新增：通过影院名和影厅名更新seat_data
    @Update("UPDATE movie_schedule SET seat_data = #{seatData} WHERE cinema_name = #{cinemaName} AND hall_name = #{hallName}")
    void updateSeatDataByCinemaAndHall(@Param("cinemaName") String cinemaName, @Param("hallName") String hallName, @Param("seatData") String seatData);
    
    @Update("UPDATE movie_schedule SET seat_data = #{seatData} WHERE cinema_name = #{cinemaName} AND hall_name = #{hallName} AND start_time = #{startTime} AND date = #{date}")
    void updateSeatDataByInfo(@Param("cinemaName") String cinemaName, @Param("hallName") String hallName, @Param("startTime") String startTime, @Param("date") String date, @Param("seatData") String seatData);
    
    // 获取用户订单列表
    @Select("SELECT * FROM movie_order WHERE user_id = #{userId} ORDER BY buy_time DESC")
    List<Map<String, Object>> getUserOrders(@Param("userId") Integer userId);
    
    // 根据订单ID查询订单
    @Select("SELECT * FROM movie_order WHERE id = #{orderId}")
    Map<String, Object> getOrderById(@Param("orderId") String orderId);
    
    // 退票操作
    @Update("UPDATE movie_order SET order_status = 2 WHERE id = #{orderId} AND order_status = 0")
    int refundOrder(@Param("orderId") String orderId);
} 