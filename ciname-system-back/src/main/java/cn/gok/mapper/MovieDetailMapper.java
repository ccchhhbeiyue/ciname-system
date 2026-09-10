package cn.gok.mapper;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
public interface MovieDetailMapper {
    @Select("SELECT id as id, name as name, image as image, category as category, " +
            "premiere_time as premiereTime, duration as duration, director as director, " +
            "actors as actors, box_office as boxOffice, fragment as fragment, " +
            "description as description, score as score, region as region FROM movie WHERE id = #{id}")
    Map<String, Object> getMovieDetail(@Param("id") int id);

    @Select("SELECT DISTINCT DATE(date) as date FROM movie_schedule WHERE movie_id = #{id} ORDER BY date")
    List<Map<String, Object>> getMovieDates(@Param("id") int id);

    @Select("SELECT DISTINCT movie_theater FROM movie_schedule WHERE movie_id = #{id} AND DATE(date) = #{date}")
    List<String> getMovieTheaters(@Param("id") int id, @Param("date") String date);

    @Select("SELECT DISTINCT c.id, c.name, c.image, c.service, c.phone, " +
        "(SELECT MIN(price) FROM movie_schedule ms2 WHERE ms2.cinema_name = c.name AND ms2.movie_id = #{id} AND DATE(ms2.date) = #{date} " +
        "AND (#{type} IS NULL OR ms2.movie_theater = #{type})) as base_price " +
        "FROM cinema c " +
        "JOIN movie_schedule ms ON c.name = ms.cinema_name " +
        "WHERE ms.movie_id = #{id} AND DATE(ms.date) = #{date} " +
        "AND (#{type} IS NULL OR ms.movie_theater = #{type})")
    List<Map<String, Object>> getCinemas(@Param("id") int id, @Param("date") String date, @Param("type") String type);

    @Select("SELECT id, start_time, end_time, hall_name, hall_id,price FROM movie_schedule " +
            "WHERE movie_id = #{movieId} AND cinema_name = #{cinemaName} AND DATE(date) = #{date} " +
            "ORDER BY start_time")
    List<Map<String, Object>> getSchedules(@Param("movieId") int movieId, @Param("cinemaName") String cinemaName, @Param("date") String date);

    @Select("SELECT * FROM movie_schedule WHERE movie_id=#{id} ORDER BY date, start_time")
    List<Map<String, Object>> getAllSchedules(int id);

    @Select("SELECT * FROM movie_comment WHERE movie_id=#{id} ORDER BY create_time DESC")
    List<Map<String, Object>> getComments(@Param("id") int id);

    //身份（userId/userName）来自服务端 Token，业务数据（body）来自客户端，两者分开传，避免被客户端覆盖
    @Insert("INSERT INTO movie_comment (movie_id, movie_name, user_id, user_name, content, create_time) " +
            "VALUES (#{body.movie_id}, #{body.movie_name}, #{userId}, #{userName}, #{body.content}, NOW())")
    void addComment(@Param("userId") Integer userId, @Param("userName") String userName,
                    @Param("body") Map<String, Object> body);
} 