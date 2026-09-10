package cn.gok.service;


import cn.gok.entity.Seat;
import cn.gok.mapper.MovieMapper;
import cn.gok.mapper.SeatMapper;
import cn.gok.util.SeatDataParser;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class MovieService {
    @Autowired
    private MovieMapper movieMapper;
    @Autowired
    private SeatMapper seatMapper;

    public List<Map<String, Object>> getHotMovies() {
        return movieMapper.getHotMovies();
    }

    public List<Map<String, Object>> getAllMovies() {
        return movieMapper.getAllMovies();
    }
    public List<Map<String, Object>> getAllCinemas() {
        return movieMapper.getAllCinemas();
    }
    public List<Map<String, Object>> getCinemaMovies(String cinemaName) {
        return movieMapper.getCinemaMovies(cinemaName);
    }
    public List<Map<String, Object>> getHallsByCinema(String cinemaName){
        return movieMapper.getHallsByCinema(cinemaName);
    }

    // 新增：添加电影
    public String addMovie(Map<String, Object> body) {
        movieMapper.addMovie(body);
        return "success";
    }

    // 添加排片，校验时间冲突
    @Transactional
    public String addSchedule(Map<String, Object> body) {
        if (!body.containsKey("hall_id") || !body.containsKey("date") || !body.containsKey("start_time") || !body.containsKey("end_time")) {
                return "参数不完整";
        }
        int hallId = Integer.parseInt(body.get("hall_id").toString());
        String date = body.get("date").toString();
        String startTime = body.get("start_time").toString();
        String endTime = body.get("end_time").toString();
        // 只在同一影厅下校验时间冲突，不影响不同影院
        int count = movieMapper.timenumber(hallId, date, startTime, endTime);
        if(count > 0) {
            log.warn("排片冲突 hallId={} date={} {}-{}", hallId, date, startTime, endTime);
            return "conflict";
        }
        String seatData = movieMapper.getSeatData(hallId);
        body.put("seat_data", seatData);
        // 插入排片
        movieMapper.addSchedule(body);
        // @Options 回填的主键是 Long 不是 Integer：JDBC 的 getGeneratedKeys() 对 MySQL
        // AUTO_INCREMENT 一律按 BIGINT 返回，而参数是 Map 时 MyBatis 没有类型信息可参考。
        // 写 (Integer) body.get("id") 会 ClassCastException，所以用 Number 收口。
        Integer scheduleId = ((Number) body.get("id")).intValue();

        List<Seat> seats = SeatDataParser.parse(seatData, scheduleId);
        if (!seats.isEmpty()) {
            seatMapper.batchInsert(seats);
        }
        log.info("新建排片 id={} hallId={} 初始化 {} 个座位", scheduleId, hallId, seats.size());
        return "success";
    }

    // 新增：获取所有排片，按影厅分组排序
    public List<Map<String, Object>> getAllSchedules() {
        return movieMapper.getAllSchedules();
    }

    // 获取指定影院、影厅、日期下所有排片
    public List<Map<String, Object>> getHallSchedules(String cinemaName, String hallName, String date) {
        return movieMapper.getHallSchedules(cinemaName, hallName, date);
    }

    // 修改排片信息
    public String updateSchedule(Map<String, Object> body) {
        movieMapper.updateSchedule(body);
        return "success";
    }

    // 新增：分类获取电影（热映、即将上映、经典）
    public Map<String, List<Map<String, Object>>> getMovieCategory() {
        List<Map<String, Object>> classicMovies = movieMapper.getClassicMovies();
        List<Map<String, Object>> nowPlayingMovies = movieMapper.getNowPlayingMovies();
        List<Map<String, Object>> comingMovies = movieMapper.getComingMovies();
        Map<String, List<Map<String, Object>>> result = new java.util.HashMap<>();
        result.put("classic", classicMovies);
        result.put("hot", nowPlayingMovies);
        result.put("coming", comingMovies);
        return result;
    }
}
