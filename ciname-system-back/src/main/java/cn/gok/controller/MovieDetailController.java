package cn.gok.controller;

import cn.gok.service.MovieDetailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class MovieDetailController {
    @Autowired
    private MovieDetailService movieDetailService;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @GetMapping("/movie/{id}")
    public Map<String, Object> getMovieDetail(@PathVariable int id) {
        return movieDetailService.getMovieDetail(id);
    }

    @GetMapping("/movie/{id}/dates")
    public List<String> getMovieDates(@PathVariable int id) {
        return movieDetailService.getMovieDates(id);
    }

    @GetMapping("/movie/{id}/theaters")
    public List<String> getMovieTheaters(@PathVariable int id, @RequestParam String date) {
        return movieDetailService.getMovieTheaters(id, date);
    }

    @GetMapping("/movie/{id}/cinemas")
    public List<Map<String, Object>> getCinemas(@PathVariable int id, @RequestParam String date, @RequestParam(required = false) String type) {
        return movieDetailService.getCinemas(id, date, type);
    }

    @GetMapping("/movie/{movieId}/cinema/{cinemaName}/schedules")
    public List<Map<String, Object>> getSchedules(
            @PathVariable int movieId,
            @PathVariable String cinemaName,
            @RequestParam String date) {
        System.out.println("!!!!!!!");
        return movieDetailService.getSchedules(movieId, cinemaName, date);
    }

    // 新增：查询某电影所有排片
    @GetMapping("/movie/{id}/schedules")
    public List<Map<String, Object>> getAllSchedules(@PathVariable int id) {
        String sql = "SELECT * FROM movie_schedule WHERE movie_id=? ORDER BY date, start_time";
        return jdbcTemplate.queryForList(sql, id);
    }

    // 获取评论列表
    @GetMapping("/movie/{id}/comments")
    public List<Map<String, Object>> getComments(@PathVariable int id) {
        String sql = "SELECT * FROM movie_comment WHERE movie_id=? ORDER BY create_time DESC";
        return jdbcTemplate.queryForList(sql, id);
    }

    // 添加评论
    @PostMapping("/movie/comment/add")
    public String addComment(@RequestBody Map<String, Object> body) {
        String sql = "INSERT INTO movie_comment (movie_id, movie_name, user_id, user_name, content, create_time) VALUES (?, ?, ?, ?, ?, NOW())";
        jdbcTemplate.update(sql,
            body.get("movie_id"),
            body.get("movie_name"),
            body.get("user_id"),
            body.get("user_name"),
            body.get("content")
        );
        return "success";
    }
} 