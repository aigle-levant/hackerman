package com.hackathon.servlet;

import com.hackathon.model.Hackathon;
import com.hackathon.service.HackathonService;
import com.hackathon.service.ValidationException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;
import java.util.List;

/**
 * Public REST endpoint for browsing hackathons:
 *   GET /api/hackathons
 *   GET /api/hackathons/{id}
 */
@WebServlet("/api/hackathons/*")
public class HackathonServlet extends HttpServlet {

    private final HackathonService hackathonService = new HackathonService();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String pathInfo = req.getPathInfo();

        try {
            if (pathInfo == null || "/".equals(pathInfo)) {
                List<Hackathon> hackathons = hackathonService.getAllHackathons();
                JsonUtil.writeJson(resp, HttpServletResponse.SC_OK, hackathons);
                return;
            }

            String trimmed = pathInfo.substring(1);
            if (trimmed.contains("/")) {
                JsonUtil.writeError(resp, HttpServletResponse.SC_NOT_FOUND, "Endpoint not found.");
                return;
            }

            int hackathonId = JsonUtil.parsePositiveInt(trimmed, "Invalid hackathon ID.");
            Hackathon hackathon = hackathonService.getHackathonById(hackathonId);
            JsonUtil.writeJson(resp, HttpServletResponse.SC_OK, hackathon);
        } catch (ValidationException ex) {
            JsonUtil.writeError(resp, ex.getStatusCode(), ex.getMessage());
        } catch (SQLException ex) {
            JsonUtil.writeError(
                resp,
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                "Failed to load hackathons from database."
            );
        }
    }
}
