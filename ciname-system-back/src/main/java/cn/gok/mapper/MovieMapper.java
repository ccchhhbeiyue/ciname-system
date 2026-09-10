package cn.gok.mapper;

import org.apache.ibatis.annotations.*;

import java.util.List;
import java.util.Map;

@Mapper
public interface MovieMapper {
    @Select("SELECT id, name, image, score FROM movie LIMIT 2")
    List<Map<String, Object>> getHotMovies();

    @Select("SELECT id, name, image, score, category, region, premiere_time, duration, schedule_start, schedule_end, box_office FROM movie")
    List<Map<String, Object>> getAllMovies();


    // 查询所有影院
    @Select("SELECT id, name, phone, service, image FROM cinema")
    List<Map<String, Object>> getAllCinemas();

    // 获取指定影城正在播放的电影
    @Select("SELECT DISTINCT m.id, m.name, m.image, m.score, m.director, m.actors, m.duration " +
            "FROM movie m " +
            "JOIN movie_schedule ms ON m.id = ms.movie_id " +
            "WHERE ms.cinema_name = #{cinemaName} " +
            "AND ms.date >= CURRENT_DATE() " +
            "ORDER BY m.name")
    List<Map<String, Object>> getCinemaMovies(@Param("cinemaName") String cinemaName);


    // 查询指定影院下所有影厅
    @Select("SELECT id, name FROM hall WHERE cinema_name=#{cinemaName}")
    List<Map<String, Object>> getHallsByCinema(@Param("cinemaName") String cinemaName);

    // 新增：添加电影接口
    @Insert("INSERT INTO movie (name, category, region, duration, premiere_time, director, actors, description, " +
            "image, fragment, score, schedule_start, schedule_end, box_office) " +
            "VALUES (#{name}, #{category}, #{region}, #{duration}, #{premiere_time}, #{director}, #{actors}, #{description}, " +
            "#{image}, #{fragment}, #{score}, #{schedule_start}, #{schedule_end}, #{box_office})")
    void addMovie(Map<String, Object> body);

    @Select("SELECT COUNT(*) FROM movie_schedule WHERE hall_id=#{hallId} AND date=#{date} AND NOT (end_time<=#{endTime} OR start_time>=#{startTime})")
    int timenumber(@Param("hallId") int hallId, @Param("date") String date, @Param("startTime") String startTime, @Param("endTime") String endTime);

    @Select("SELECT seat_data FROM hall WHERE id=#{hallId}")
    String getSeatData(@Param("hallId") int hallId);

    //插入排片
    @Insert("INSERT INTO movie_schedule (movie_id, hall_id, hall_name, start_time, end_time, " +
            "price, date, cinema_name, movie_theater, seat_data) VALUES (#{movie_id}, #{hall_id}, #{hall_name}, #{start_time}, #{end_time}," +
            "#{price}, #{date}, #{cinema_name}, #{movie_theater}, #{seat_data})")
    @Options(useGeneratedKeys = true, keyProperty = "id", keyColumn = "id")
    void addSchedule(Map<String, Object> body);

    // 新增：获取所有排片，按影厅分组排序
    @Select("SELECT * FROM movie_schedule ORDER BY hall_name, date, start_time")
    List<Map<String, Object>> getAllSchedules();

    // 获取指定影院、影厅、日期下所有排片
    @Select("SELECT * FROM movie_schedule WHERE cinema_name=#{cinemaName} AND hall_name=#{hallName} AND date=#{date} ORDER BY start_time")
    List<Map<String, Object>> getHallSchedules(@Param("cinemaName") String cinemaName, @Param("hallName") String hallName, @Param("date") String date);

    // 修改排片信息
    @Update("UPDATE movie_schedule SET start_time=#{start_time}, end_time=#{end_time}, price=#{price}, movie_theater=#{movie_theater} WHERE id=#{id}")
    void updateSchedule(Map<String, Object> body);


    // 经典影片：有结束时间 schedule_end 不为空
    @Select("SELECT id, name, image, score, schedule_start, schedule_end FROM movie WHERE schedule_end IS NOT NULL")
    List<Map<String, Object>> getClassicMovies();

    // 正在热映：有开始时间且已过当前时间，且结束时间为空
    @Select("SELECT id, name, image, score, schedule_start, schedule_end FROM movie WHERE schedule_start IS NOT NULL AND schedule_start <= CURRENT_DATE() AND (schedule_end IS NULL OR schedule_end > CURRENT_DATE())")
    List<Map<String, Object>> getNowPlayingMovies();

    // 即将上映：没有开始时间或开始时间大于当前时间
    @Select("SELECT id, name, image, score, schedule_start, schedule_end FROM movie WHERE schedule_start IS NULL OR schedule_start > CURRENT_DATE()")
    List<Map<String, Object>> getComingMovies();
    }
