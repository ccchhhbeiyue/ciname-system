package cn.gok.service;

import cn.gok.mapper.MovieDetailMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class MovieDetailService {
    @Autowired
    private MovieDetailMapper movieDetailMapper;

    public Map<String, Object> getMovieDetail(int id) {
        return movieDetailMapper.getMovieDetail(id);
    }

    public List<String> getMovieDates(int id) {
        List<Map<String, Object>> rows = movieDetailMapper.getMovieDates(id);
        return rows.stream().map(row -> row.get("date").toString()).toList();
    }

    public List<String> getMovieTheaters(int id, String date) {
        return movieDetailMapper.getMovieTheaters(id, date);
    }

    public List<Map<String, Object>> getCinemas(int id, String date, String type) {
        return movieDetailMapper.getCinemas(id, date, type);
    }

    public List<Map<String, Object>> getSchedules(int movieId, String cinemaName, String date) {
        return movieDetailMapper.getSchedules(movieId, cinemaName, date);
    }

    public List<Map<String, Object>> getAllSchedules(int id) {
        return movieDetailMapper.getAllSchedules(id);
    }

    public List<Map<String, Object>> getComments(int id) {
        return movieDetailMapper.getComments(id);
    }

    public void addComment(Integer userId,String userName, Map<String, Object> body){
        movieDetailMapper.addComment(userId,userName,body);
    }
} 