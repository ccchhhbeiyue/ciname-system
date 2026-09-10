package cn.gok.mapper;

import cn.gok.entity.Seat;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface SeatMapper {
    // 批量插入：一场排片 100 个座位 = 一条 SQL，不是 100 条
    void batchInsert(@Param("seats") List<Seat> seats);

    void deleteByScheduleId(@Param("scheduleId") Integer scheduleId);

    List<Seat> findByScheduleId(@Param("scheduleId") Integer scheduleId);

    /**
     * 占座。返回影响行数：1 = 占座成功，0 = 座位已被他人抢占。
     * WHERE 里的 status = 0 不是筛选条件，是断言——
     * 它让"失败"表现为"匹配不到行"，从而使影响行数成为可观测的信号。
     */
    int occupySeat(@Param("scheduleId") Integer scheduleId,
                   @Param("rowNo") Integer rowNo,
                   @Param("colNo") Integer colNo);

    /** 释放座位（退票）。同样带 status = 1 断言。 */
    int releaseSeat(@Param("scheduleId") Integer scheduleId,
                    @Param("rowNo") Integer rowNo,
                    @Param("colNo") Integer colNo);
}
