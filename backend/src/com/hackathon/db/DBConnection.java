package com.hackathon.db;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * JDBC connection utility for MySQL (hackathon_db).
 */
public final class DBConnection {

    private static final String DEFAULT_URL =
        "jdbc:mysql://localhost:3306/hackathon_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
    private static final String DEFAULT_USER = "root";

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException ex) {
            throw new ExceptionInInitializerError(
                "MySQL Connector/J driver not found on classpath: " + ex.getMessage()
            );
        }
    }

    private DBConnection() {
    }

    public static Connection getConnection() throws SQLException {
        String url = AppConfig.get("DB_URL", "db.url", DEFAULT_URL);
        String user = AppConfig.get("DB_USER", "db.user", DEFAULT_USER);
        String password;

        try {
            password = AppConfig.require("DB_PASSWORD", "db.password", "Database password");
        } catch (IllegalStateException ex) {
            throw new SQLException(ex.getMessage(), ex);
        }

        return DriverManager.getConnection(url, user, password);
    }
}
