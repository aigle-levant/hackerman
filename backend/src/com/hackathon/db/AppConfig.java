package com.hackathon.db;

import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

/**
 * Loads application configuration from environment variables first,
 * falling back to config.properties on the classpath or local filesystem.
 */
public final class AppConfig {

    private static final Properties FILE_PROPS = loadProperties();

    private AppConfig() {
    }

    private static Properties loadProperties() {
        Properties props = new Properties();

        // 1. Try classpath (WEB-INF/classes/config.properties inside Tomcat WAR)
        try (InputStream in = AppConfig.class.getClassLoader().getResourceAsStream("config.properties")) {
            if (in != null) {
                props.load(in);
                return props;
            }
        } catch (IOException ignored) {
            // Fall through to filesystem lookup
        }

        // 2. Fallback paths when running standalone tests from project root
        String[] candidatePaths = {
            "backend/web/WEB-INF/classes/config.properties",
            "backend/web/WEB-INF/config.properties",
            "config.properties"
        };
        for (String path : candidatePaths) {
            try (InputStream in = new FileInputStream(path)) {
                props.load(in);
                return props;
            } catch (IOException ignored) {
                // Try next path
            }
        }

        return props;
    }

    public static String get(String envKey, String propKey, String defaultValue) {
        String envVal = System.getenv(envKey);
        if (envVal != null && !envVal.trim().isEmpty()) {
            return envVal.trim();
        }

        String propVal = FILE_PROPS.getProperty(propKey);
        if (propVal != null && !propVal.trim().isEmpty()) {
            return propVal.trim();
        }

        return defaultValue;
    }

    public static String require(String envKey, String propKey, String label) {
        String value = get(envKey, propKey, null);
        if (value == null || value.isEmpty()) {
            throw new IllegalStateException(
                label + " is not configured. Set environment variable " + envKey
                    + " or define '" + propKey + "' in backend/web/WEB-INF/classes/config.properties."
            );
        }
        return value;
    }
}
