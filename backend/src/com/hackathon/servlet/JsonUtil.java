package com.hackathon.servlet;

import com.google.gson.Gson;
import com.google.gson.JsonSyntaxException;
import com.hackathon.service.ValidationException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.BufferedReader;
import java.io.IOException;
import java.util.Collections;

/**
 * Shared JSON serialization, parsing, and session guard helpers for servlets.
 */
public final class JsonUtil {

    private static final Gson GSON = new Gson();

    private JsonUtil() {
    }

    public static <T> T readJson(HttpServletRequest req, Class<T> clazz) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = req.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }

        String raw = sb.toString().trim();
        if (raw.isEmpty()) {
            throw new ValidationException(400, "Request body cannot be empty.");
        }

        try {
            return GSON.fromJson(raw, clazz);
        } catch (JsonSyntaxException ex) {
            throw new ValidationException(400, "Invalid JSON request body.");
        }
    }

    public static void writeJson(HttpServletResponse resp, int statusCode, Object payload)
        throws IOException {
        resp.setStatus(statusCode);
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        resp.getWriter().write(GSON.toJson(payload));
    }

    public static void writeError(HttpServletResponse resp, int statusCode, String message)
        throws IOException {
        writeJson(resp, statusCode, Collections.singletonMap("error", message));
    }

    public static boolean requireAdminSession(HttpServletRequest req, HttpServletResponse resp)
        throws IOException {
        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("adminUser") == null) {
            writeError(resp, HttpServletResponse.SC_UNAUTHORIZED, "Unauthorized. Please log in as admin.");
            return false;
        }
        return true;
    }

    public static int parsePositiveInt(String raw, String errorMessage) {
        try {
            int value = Integer.parseInt(raw);
            if (value <= 0) {
                throw new ValidationException(400, errorMessage);
            }
            return value;
        } catch (NumberFormatException ex) {
            throw new ValidationException(400, errorMessage);
        }
    }
}
