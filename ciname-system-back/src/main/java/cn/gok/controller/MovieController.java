package cn.gok.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;

@CrossOrigin
@RestController
@RequestMapping("/api")
public class MovieController {
    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/hot-movies")
    public List<Map<String, Object>> getHotMovies() {
        String sql = "SELECT id, name, image, score FROM movie LIMIT 2";
        return jdbcTemplate.queryForList(sql);
    }

    @GetMapping("/all-movies")
    public List<Map<String, Object>> getAllMovies() {
        String sql = "SELECT id, name, image, score, category, region, premiere_time, duration, schedule_start, schedule_end, box_office FROM movie";
        return jdbcTemplate.queryForList(sql);
    }

    // 查询所有影院
    @GetMapping("/all-cinemas")
    public List<Map<String, Object>> getAllCinemas() {
        String sql = "SELECT id, name, phone, service, image FROM cinema";
        return jdbcTemplate.queryForList(sql);
    }

    // 获取影院详细信息（用于影院页面）
    @GetMapping("/cinemas")
    public List<Map<String, Object>> getCinemas() {
        String sql = "SELECT id, name, phone, service, image FROM cinema";
        return jdbcTemplate.queryForList(sql);
    }

    // 获取指定影城正在播放的电影
    @GetMapping("/cinema/{cinemaName}/movies")
    public List<Map<String, Object>> getCinemaMovies(@PathVariable String cinemaName) {
        String sql = "SELECT DISTINCT m.id, m.name, m.image, m.score, m.director, m.actors, m.duration " +
                     "FROM movie m " +
                     "JOIN movie_schedule ms ON m.id = ms.movie_id " +
                     "WHERE ms.cinema_name = ? " +
                     "AND ms.date >= CURRENT_DATE() " +
                     "ORDER BY m.name";
        return jdbcTemplate.queryForList(sql, cinemaName);
    }

    // 查询指定影院下所有影厅
    @GetMapping("/halls-by-cinema")
    public List<Map<String, Object>> getHallsByCinema(@RequestParam String cinemaName) {
        String sql = "SELECT id, name FROM hall WHERE cinema_name=?";
        return jdbcTemplate.queryForList(sql, cinemaName);
    }

    // 新增：添加电影接口
    @PostMapping("/movie/add")
    public String addMovie(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO movie (name, category, region, duration, premiere_time, director, actors, description, image, fragment, score, schedule_start, schedule_end, box_office) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try {
            jdbcTemplate.update(sql,
                body.get("name"),
                body.get("category"),
                body.get("region"),
                body.get("duration"),
                body.get("premiere_time"),
                body.get("director"),
                body.get("actors"),
                body.get("description"),
                body.get("image"),
                body.get("fragment"),
                body.get("score"),
                body.get("schedule_start"),
                body.get("schedule_end"),
                body.get("box_office"));
            return "success";
        } catch (Exception e) {
            return "fail";
        }
    }

    // 添加排片，校验时间冲突
    @PostMapping("/schedule/add")
    public String addSchedule(@RequestBody Map<String, Object> body) {
        try {
            if (!body.containsKey("hall_id") || !body.containsKey("date") || !body.containsKey("start_time") || !body.containsKey("end_time")) {
                return "参数不完整";
            }
            int hallId = Integer.parseInt(body.get("hall_id").toString());
            String date = body.get("date").toString();
            String startTime = body.get("start_time").toString();
            String endTime = body.get("end_time").toString();
            // 只在同一影厅下校验时间冲突，不影响不同影院
            String checkSql = "SELECT COUNT(*) FROM movie_schedule WHERE hall_id=? AND date=? AND NOT (end_time<=? OR start_time>=?)";
            int count = jdbcTemplate.queryForObject(checkSql, Integer.class, hallId, date, startTime, endTime);
            if(count > 0) {
                System.out.println("排片冲突：" + hallId + ", " + date + ", " + startTime + "-" + endTime);
                return "conflict";
            }
            // 自动获取seat_data
            String seatData = "";
            try {
                seatData = jdbcTemplate.queryForObject("SELECT seat_data FROM hall WHERE id=?", String.class, hallId);
            } catch (Exception e) {
                seatData = "";
            }
            // 插入排片
            String sql = "INSERT INTO movie_schedule (movie_id, hall_id, hall_name, start_time, end_time, price, date, cinema_name, movie_theater, seat_data) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            jdbcTemplate.update(sql,
                body.get("movie_id").toString(),
                String.valueOf(hallId),
                body.get("hall_name").toString(),
                startTime,
                endTime,
                body.get("price").toString(),
                date,
                body.get("cinema_name").toString(),
                body.get("movie_theater").toString(),
                seatData
            );
            return "success";
        } catch (Exception e) {
            e.printStackTrace();
            return "fail: " + e.getMessage();
        }
    }

    // 新增：获取所有排片，按影厅分组排序
    @GetMapping("/all-schedules")
    public List<Map<String, Object>> getAllSchedules() {
        String sql = "SELECT * FROM movie_schedule ORDER BY hall_name, date, start_time";
        return jdbcTemplate.queryForList(sql);
    }

    // 获取指定影院、影厅、日期下所有排片
    @GetMapping("/hall-schedules")
    public List<Map<String, Object>> getHallSchedules(@RequestParam String cinemaName, @RequestParam String hallName, @RequestParam String date) {
        String sql = "SELECT * FROM movie_schedule WHERE cinema_name=? AND hall_name=? AND date=? ORDER BY start_time";
        return jdbcTemplate.queryForList(sql, cinemaName, hallName, date);
    }

    // 修改排片信息
    @PostMapping("/schedule/update")
    public String updateSchedule(@RequestBody Map<String, Object> body) {
        try {
            int id = Integer.parseInt(body.get("id").toString());
            String startTime = body.get("start_time").toString();
            String endTime = body.get("end_time").toString();
            String price = body.get("price").toString();
            String movieTheater = body.get("movie_theater").toString();
            String sql = "UPDATE movie_schedule SET start_time=?, end_time=?, price=?, movie_theater=? WHERE id=?";
            jdbcTemplate.update(sql, startTime, endTime, price, movieTheater, id);
            return "success";
        } catch (Exception e) {
            e.printStackTrace();
            return "fail: " + e.getMessage();
        }
    }

    // 新增：分类获取电影（热映、即将上映、经典）
    @GetMapping("/movie-category")
    public Map<String, List<Map<String, Object>>> getMovieCategory() {
        String now = "CURRENT_DATE()";
        // 经典影片：有结束时间 schedule_end 不为空
        String classicSql = "SELECT id, name, image, score, schedule_start, schedule_end FROM movie WHERE schedule_end IS NOT NULL";
        // 正在热映：有开始时间且已过当前时间，且结束时间为空
        String hotSql = "SELECT id, name, image, score, schedule_start, schedule_end FROM movie WHERE schedule_start IS NOT NULL AND schedule_start <= CURRENT_DATE() AND (schedule_end IS NULL OR schedule_end > CURRENT_DATE())";
        // 即将上映：没有开始时间或开始时间大于当前时间
        String comingSql = "SELECT id, name, image, score, schedule_start, schedule_end FROM movie WHERE schedule_start IS NULL OR schedule_start > CURRENT_DATE()";
        Map<String, List<Map<String, Object>>> result = new java.util.HashMap<>();
        result.put("classic", jdbcTemplate.queryForList(classicSql));
        result.put("hot", jdbcTemplate.queryForList(hotSql));
        result.put("coming", jdbcTemplate.queryForList(comingSql));
        return result;
    }
} 