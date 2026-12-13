package com.hackathon.servlet;

import com.hackathon.model.Team;
import com.hackathon.service.TeamRegistrationService;
import com.hackathon.service.ValidationException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Public REST endpoint for registering a team and its members:
 *   POST /api/teams/register
 */
@WebServlet("/api/teams/register")
public class TeamRegistrationServlet extends HttpServlet {

    private final TeamRegistrationService registrationService = new TeamRegistrationService();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            Team requestTeam = JsonUtil.readJson(req, Team.class);
            Team savedTeam = registrationService.registerTeam(requestTeam);

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("message", "Team registered successfully!");
            body.put("team", savedTeam);

            JsonUtil.writeJson(resp, HttpServletResponse.SC_CREATED, body);
        } catch (ValidationException ex) {
            JsonUtil.writeError(resp, ex.getStatusCode(), ex.getMessage());
        } catch (SQLException ex) {
            JsonUtil.writeError(
                resp,
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                "Database error while registering team."
            );
        }
    }
}
