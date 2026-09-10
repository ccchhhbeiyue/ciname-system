package cn.gok.controller;

import cn.gok.service.MovieDetailService;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

import static cn.gok.constant.AuthConstant.*;

@RestController
@RequestMapping("/api")
public class MovieDetailController {
    @Autowired
    private MovieDetailService movieDetailService;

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
        return movieDetailService.getSchedules(movieId, cinemaName, date);
    }

    // 新增：查询某电影所有排片
    @GetMapping("/movie/{id}/schedules")
    public List<Map<String, Object>> getAllSchedules(@PathVariable int id) {
        return movieDetailService.getAllSchedules(id);
    }

    // 获取评论列表
    @GetMapping("/movie/{id}/comments")
    public List<Map<String, Object>> getComments(@PathVariable int id) {
        return movieDetailService.getComments(id);
    }

    // 添加评论
    @PostMapping("/movie/comment/add")
    public String addComment(@RequestBody Map<String, Object> body,@RequestAttribute(CLAIMS_ATTR) Claims claims) {
        Integer userId=((Number)claims.get(CLAIM_USER_ID)).intValue();
        String userName=(String)claims.get(CLAIM_NAME);
        movieDetailService.addComment(userId, userName, body);
        return "success";
    }
} 