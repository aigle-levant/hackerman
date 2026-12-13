package com.hackathon.db;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/**
 * Standalone CLI test for Phase 3: verifies JDBC connectivity and runs a SELECT query.
 */
public class DBConnectionTest {

    public static void main(String[] args) {
        String sql = "SELECT hackathon_id, name, location, registration_deadline, max_team_size "
            + "FROM hackathons ORDER BY hackathon_id";

        try (
            Connection conn = DBConnection.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql);
            ResultSet rs = stmt.executeQuery()
        ) {
            System.out.println("Connected to MySQL (hackathon_db) successfully!");
            System.out.println("--------------------------------------------------");

            int count = 0;
            while (rs.next()) {
                count++;
                System.out.printf(
                    "#%d | %s | %s | Deadline: %s | Max Team: %d%n",
                    rs.getInt("hackathon_id"),
                    rs.getString("name"),
                    rs.getString("location"),
                    rs.getString("registration_deadline"),
                    rs.getInt("max_team_size")
                );
            }
            System.out.println("--------------------------------------------------");
            System.out.println("Total hackathons fetched: " + count);
        } catch (SQLException ex) {
            System.err.println("Database connection test failed: " + ex.getMessage());
            System.exit(1);
        }
    }
}
