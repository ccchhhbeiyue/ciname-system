package cn.gok;

import cn.gok.entity.Seat;
import cn.gok.mapper.MovieMapper;
import cn.gok.mapper.SeatMapper;
import cn.gok.util.SeatDataParser;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@SpringBootTest          // 启动完整 Spring 上下文，才能 @Autowired 到 Mapper
class SeatMigrationTest {

    @Autowired
    private MovieMapper movieMapper;
    @Autowired
    private SeatMapper seatMapper;

    @Test
    @Disabled("一次性数据迁移，6a 已执行完毕。禁止重跑：6b 之后 movie_schedule.seat_data "
            + "退化为静态模板，重跑会把已售座位状态刷回 0，导致座位重复售出。")
    void migrateSeatData() {
        List<Map<String, Object>> schedules = movieMapper.getAllSchedules();   // SELECT *，含 id 和 seat_data
        int total = 0;
        for (Map<String, Object> s : schedules) {
            Integer scheduleId = ((Number) s.get("id")).intValue();
            String seatData = (String) s.get("seat_data");
            if (seatData == null || seatData.isBlank()) continue;

            seatMapper.deleteByScheduleId(scheduleId);      // ← 幂等的关键
            List<Seat> seats = SeatDataParser.parse(seatData, scheduleId);
            if (!seats.isEmpty()) {
                seatMapper.batchInsert(seats);
                total += seats.size();
            }
            System.out.println("排片 " + scheduleId + " → " + seats.size() + " 个座位");
        }
        System.out.println("迁移完成，共 " + total + " 行");
    }
}
