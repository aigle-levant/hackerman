package com.hackathon.servlet;

import com.hackathon.service.AdminAuthService;
import com.hackathon.service.ValidationException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Authenticates administrator credentials and starts an HttpSession:
 *   POST /api/admin/login
 */
@WebServlet("/api/admin/login")
public class AdminLoginServlet extends HttpServlet {

    private final AdminAuthService authService = new AdminAuthService();

    private static class LoginRequest {
        String username;
        String password;
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            LoginRequest body = JsonUtil.readJson(req, LoginRequest.class);
            String username = body.username == null ? "" : body.username.trim();
            String password = body.password == null ? "" : body.password;

            if (username.isEmpty() || password.isEmpty()) {
                JsonUtil.writeError(
                    resp,
                    HttpServletResponse.SC_BAD_REQUEST,
                    "Username and password are required."
                );
                return;
            }

            if (!authService.authenticate(username, password)) {
                JsonUtil.writeError(
                    resp,
                    HttpServletResponse.SC_UNAUTHORIZED,
                    "Invalid username or password."
                );
                return;
            }

            HttpSession session = req.getSession(true);
            session.setAttribute("adminUser", username);

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("message", "Login successful.");
            result.put("username", username);
            JsonUtil.writeJson(resp, HttpServletResponse.SC_OK, result);
        } catch (ValidationException ex) {
            JsonUtil.writeError(resp, ex.getStatusCode(), ex.getMessage());
        } catch (IllegalStateException ex) {
            JsonUtil.writeError(
                resp,
                HttpServletResponse.SC_INTERNAL_SERVER_ERROR,
                ex.getMessage()
            );
        }
    }
}
