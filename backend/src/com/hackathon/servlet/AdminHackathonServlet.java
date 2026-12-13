package com.hackathon.servlet;

import com.hackathon.model.Hackathon;
import com.hackathon.model.Team;
import com.hackathon.service.HackathonService;
import com.hackathon.service.TeamRegistrationService;
import com.hackathon.service.ValidationException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Session-protected admin REST endpoints:
 *   GET /api/admin/hackathons
 *   GET /api/admin/hackathons/{id}/teams
 */
@WebServlet("/api/admin/hackathons/*")
public class AdminHackathonServlet extends HttpServlet {

    private final HackathonService hackathonService = new HackathonService();
    private final TeamRegistrationService registrationService = new TeamRegistrationService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        if (!JsonUtil.requireAdminSession(req, resp)) {
            return;
        }

        String pathInfo = req.getPathInfo();

        try {
            if (pathInfo == null || "/".equals(pathInfo)) {
                List<Hackathon> hackathons = hackathonService.getAllHackathons();
                JsonUtil.writeJson(resp, HttpServletResponse.SC_OK, hackathons);
                return;
            }

            String[] parts = pathInfo.substring(1).split("/");
            if (parts.length == 2 && "teams".equals(parts[1])) {
                int hackathonId = JsonUtil.parsePositiveInt(parts[0], "Invalid hackathon ID.");
                List<Team> teams = registrationService.getTeamsForHackathon(hackathonId);

                Map<String, Object> body = new LinkedHashMap<>();
                body.put("hackathonId", hackathonId);
                body.put("totalTeams", teams.size());
                body.put("teams", teams);
                JsonUtil.writeJson(resp, HttpServletResponse.SC_OK, body);
                return;
            }

            JsonUtil.writeError(resp, HttpServletResponse.SC_NOT_FOUND, "Endpoint not found.");
        } catch (ValidationException ex) {
            JsonUtil.writeError(resp, ex.getStatusCode(), ex.getMessage());
        } catch (SQLException ex) {
            JsonUtil.writeError(
                resp,
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                "Database error while loading admin data."
            );
        }
    }
}
