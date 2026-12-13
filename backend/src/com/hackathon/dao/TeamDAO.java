package com.hackathon.dao;

import com.hackathon.db.DBConnection;
import com.hackathon.model.Team;
import com.hackathon.model.TeamMember;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Data Access Object for teams and team members, using JDBC transactions for registration.
 */
public class TeamDAO {

    public boolean existsByHackathonAndTeamName(int hackathonId, String teamName) throws SQLException {
        String sql = "SELECT 1 FROM teams WHERE hackathon_id = ? "
            + "AND LOWER(TRIM(team_name)) = LOWER(TRIM(?)) LIMIT 1";

        try (
            Connection conn = DBConnection.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, hackathonId);
            stmt.setString(2, teamName);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next();
            }
        }
    }

    public Team createTeamWithMembers(Team team) throws SQLException {
        String insertTeamSql =
            "INSERT INTO teams (hackathon_id, team_name, leader_name, leader_email) "
                + "VALUES (?, ?, ?, ?)";
        String insertMemberSql =
            "INSERT INTO team_members (team_id, member_name, email) VALUES (?, ?, ?)";
        String selectTimestampSql =
            "SELECT registered_at FROM teams WHERE team_id = ?";

        Connection conn = DBConnection.getConnection();
        try {
            conn.setAutoCommit(false);

            int generatedTeamId;
            try (PreparedStatement teamStmt = conn.prepareStatement(insertTeamSql, Statement.RETURN_GENERATED_KEYS)) {
                teamStmt.setInt(1, team.getHackathonId());
                teamStmt.setString(2, team.getTeamName());
                teamStmt.setString(3, team.getLeaderName());
                teamStmt.setString(4, team.getLeaderEmail());
                teamStmt.executeUpdate();

                try (ResultSet keys = teamStmt.getGeneratedKeys()) {
                    if (!keys.next()) {
                        throw new SQLException("Failed to obtain generated team_id.");
                    }
                    generatedTeamId = keys.getInt(1);
                    team.setTeamId(generatedTeamId);
                }
            }

            try (PreparedStatement memberStmt = conn.prepareStatement(insertMemberSql, Statement.RETURN_GENERATED_KEYS)) {
                for (TeamMember member : team.getMembers()) {
                    member.setTeamId(generatedTeamId);
                    memberStmt.setInt(1, generatedTeamId);
                    memberStmt.setString(2, member.getMemberName());
                    memberStmt.setString(3, member.getEmail());
                    memberStmt.addBatch();
                }
                memberStmt.executeBatch();

                try (ResultSet memberKeys = memberStmt.getGeneratedKeys()) {
                    int idx = 0;
                    while (memberKeys.next() && idx < team.getMembers().size()) {
                        team.getMembers().get(idx).setMemberId(memberKeys.getInt(1));
                        idx++;
                    }
                }
            }

            try (PreparedStatement tsStmt = conn.prepareStatement(selectTimestampSql)) {
                tsStmt.setInt(1, generatedTeamId);
                try (ResultSet tsRs = tsStmt.executeQuery()) {
                    if (tsRs.next()) {
                        team.setRegisteredAt(tsRs.getString("registered_at"));
                    }
                }
            }

            conn.commit();
            return team;
        } catch (SQLException ex) {
            try {
                conn.rollback();
            } catch (SQLException rollbackEx) {
                ex.addSuppressed(rollbackEx);
            }
            throw ex;
        } finally {
            try {
                conn.setAutoCommit(true);
            } catch (SQLException ignored) {
                // Connection closing next
            }
            conn.close();
        }
    }

    public List<Team> findByHackathonIdWithMembers(int hackathonId) throws SQLException {
        String sql =
            "SELECT t.team_id, t.hackathon_id, t.team_name, t.leader_name, t.leader_email, t.registered_at, "
                + "m.member_id, m.member_name, m.email "
                + "FROM teams t "
                + "LEFT JOIN team_members m ON t.team_id = m.team_id "
                + "WHERE t.hackathon_id = ? "
                + "ORDER BY t.registered_at DESC, t.team_id DESC, m.member_id ASC";

        Map<Integer, Team> teamMap = new LinkedHashMap<>();

        try (
            Connection conn = DBConnection.getConnection();
            PreparedStatement stmt = conn.prepareStatement(sql)
        ) {
            stmt.setInt(1, hackathonId);
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    int teamId = rs.getInt("team_id");
                    Team team = teamMap.get(teamId);
                    if (team == null) {
                        team = new Team();
                        team.setTeamId(teamId);
                        team.setHackathonId(rs.getInt("hackathon_id"));
                        team.setTeamName(rs.getString("team_name"));
                        team.setLeaderName(rs.getString("leader_name"));
                        team.setLeaderEmail(rs.getString("leader_email"));
                        team.setRegisteredAt(rs.getString("registered_at"));
                        teamMap.put(teamId, team);
                    }

                    int memberId = rs.getInt("member_id");
                    if (!rs.wasNull()) {
                        TeamMember member = new TeamMember();
                        member.setMemberId(memberId);
                        member.setTeamId(teamId);
                        member.setMemberName(rs.getString("member_name"));
                        member.setEmail(rs.getString("email"));
                        team.getMembers().add(member);
                    }
                }
            }
        }

        return new ArrayList<>(teamMap.values());
    }
}
