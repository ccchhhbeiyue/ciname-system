package cn.gok.util;

import cn.gok.entity.Seat;

import java.util.ArrayList;
import java.util.List;
import java.util.StringJoiner;

public class SeatDataParser {
    private SeatDataParser(){}

    public static List<Seat> parse(String seatData, Integer scheduleId) {
        if (seatData == null){
            throw new IllegalArgumentException("SeatData不能为null");
        }
        List<Seat> seatList = new ArrayList<>();
        // seat_data 格式：(row,col,status,type)，以 ")," 分隔，row/col 为 1-based，原样入库。
        String[] arr = seatData.split("\\),\\(");
        for (int j = 0; j < arr.length; j++) {
            String item = arr[j].replace("(", "").replace(")", "");
            String[] parts = item.split(",");
            int row = Integer.parseInt(parts[0]);
            int col = Integer.parseInt(parts[1]);
            int status = Integer.parseInt(parts[2]);
            int vip = Integer.parseInt(parts[3]);
            Seat seat = new Seat();
            seat.setScheduleId(scheduleId);
            seat.setRowNo(row);
            seat.setColNo(col);
            seat.setStatus(status);
            seat.setSeatType(vip);
            seatList.add(seat);
        }
        return seatList;
    }

    public static String format(List<Seat> seats){
        if (seats == null || seats.isEmpty()){
            return "";
        }
        StringJoiner sj = new StringJoiner("),(", "(", ")");
        for (Seat s : seats) {
            sj.add(s.getRowNo() + "," + s.getColNo() + "," + s.getStatus() + "," + s.getSeatType());
        }
        return sj.toString();
    }
}
