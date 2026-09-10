package cn.gok.controller;

import cn.gok.service.MovieService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.beans.factory.annotation.Autowired;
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
@Slf4j
public class MovieController {
    @Autowired
    private MovieService movieService;

    @GetMapping("/hot-movies")
    public List<Map<String, Object>> getHotMovies() {
        return movieService.getHotMovies();
    }

    @GetMapping("/all-movies")
    public List<Map<String, Object>> getAllMovies() {
        return movieService.getAllMovies();
    }

    // 查询所有影院
    @GetMapping("/all-cinemas")
    public List<Map<String, Object>> getAllCinemas() {
        return movieService.getAllCinemas();
    }

    // 获取影院详细信息（用于影院页面）
    @GetMapping("/cinemas")
    public List<Map<String, Object>> getCinemas() {
        return movieService.getAllCinemas();
    }
    // 获取指定影城正在播放的电影
    @GetMapping("/cinema/{cinemaName}/movies")
    public List<Map<String, Object>> getCinemaMovies(@PathVariable String cinemaName) {
        return movieService.getCinemaMovies(cinemaName);
    }

    // 查询指定影院下所有影厅
    @GetMapping("/halls-by-cinema")
    public List<Map<String, Object>> getHallsByCinema(@RequestParam String cinemaName) {
        return movieService.getHallsByCinema(cinemaName);
    }

    // 新增：添加电影接口
    @PostMapping("/movie/add")
    public String addMovie(@RequestBody Map<String, Object> body) {
        return movieService.addMovie(body);
    }

    // 添加排片，校验时间冲突
    @PostMapping("/schedule/add")
    public String addSchedule(@RequestBody Map<String, Object> body) {
        return movieService.addSchedule(body);
    }

    // 新增：获取所有排片，按影厅分组排序
    @GetMapping("/all-schedules")
    public List<Map<String, Object>> getAllSchedules() {
        return movieService.getAllSchedules();
    }

    // 获取指定影院、影厅、日期下所有排片
    @GetMapping("/hall-schedules")
    public List<Map<String, Object>> getHallSchedules(@RequestParam String cinemaName, @RequestParam String hallName, @RequestParam String date) {
        return movieService.getHallSchedules(cinemaName, hallName, date);
    }

    // 修改排片信息
    @PostMapping("/schedule/update")
    public String updateSchedule(@RequestBody Map<String, Object> body) {
            return movieService.updateSchedule(body);
    }

    // 新增：分类获取电影（热映、即将上映、经典）
    @GetMapping("/movie-category")
    public Map<String, List<Map<String, Object>>> getMovieCategory() {
        Map<String, List<Map<String, Object>>> result = movieService.getMovieCategory();
        return result;
    }
} 