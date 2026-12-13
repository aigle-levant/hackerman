package com.hackathon.service;

import com.hackathon.db.AppConfig;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/**
 * Verifies administrator login credentials against configured server settings.
 */
public class AdminAuthService {

    public boolean authenticate(String username, String password) {
        if (username == null || password == null) {
            return false;
        }

        String configuredUser = AppConfig.get("ADMIN_USERNAME", "admin.username", "admin");
        String configuredPass = AppConfig.require(
            "ADMIN_PASSWORD",
            "admin.password",
            "Admin password"
        );

        boolean userMatch = constantTimeEquals(username.trim(), configuredUser);
        boolean passMatch = constantTimeEquals(password, configuredPass);
        return userMatch && passMatch;
    }

    private static boolean constantTimeEquals(String a, String b) {
        byte[] aBytes = a.getBytes(StandardCharsets.UTF_8);
        byte[] bBytes = b.getBytes(StandardCharsets.UTF_8);
        return MessageDigest.isEqual(aBytes, bBytes);
    }
}
