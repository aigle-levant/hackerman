package com.hackathon.dao;

import com.hackathon.db.DBConnection;
import com.hackathon.model.Hackathon;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * Data Access Object for reading hackathon records from MySQL.
 */
public class HackathonDAO {

    private static final String BASE_SELECT =
        "SELECT hackathon_id, name, description, location, country, city, theme, "
            + "start_date, end_date, registration_deadline, max_team_size FROM hackathons";

    public List<Hackathon> findAll() throws SQLException {
        String sql = BASE_SELECT + " ORDER BY start_date ASC, hackathon_id ASC";
        List<Hackathon> hackathons = new ArrayList<>();

        try (
            Connection conn = DBConnection.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql);
            ResultSet rs = stmt.executeQuery()
        ) {
            while (rs.next()) {
                hackathons.add(mapRow(rs));
            }
        }

        return hackathons;
    }

    public Hackathon findById(int hackathonId) throws SQLException {
        String sql = BASE_SELECT + " WHERE hackathon_id = ?";

        try (
            Connection conn = DBConnection.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, hackathonId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        }

        return null;
    }

    private Hackathon mapRow(ResultSet rs) throws SQLException {
        Hackathon h = new Hackathon();
        h.setHackathonId(rs.getInt("hackathon_id"));
        h.setName(rs.getString("name"));
        h.setDescription(rs.getString("description"));
        h.setLocation(rs.getString("location"));
        h.setCountry(rs.getString("country"));
        h.setCity(rs.getString("city"));
        h.setTheme(rs.getString("theme"));
        h.setStartDate(rs.getString("start_date"));
        h.setEndDate(rs.getString("end_date"));
        h.setRegistrationDeadline(rs.getString("registration_deadline"));
        h.setMaxTeamSize(rs.getInt("max_team_size"));
        return h;
    }
}
