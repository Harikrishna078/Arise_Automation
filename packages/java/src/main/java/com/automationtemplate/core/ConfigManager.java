package com.automationtemplate.core;

import org.yaml.snakeyaml.Yaml;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;

public class ConfigManager {
    private final Map<String, Object> merged;

    public ConfigManager(String env) {
        Path root = Paths.get("").toAbsolutePath().getParent().getParent();
        Path configDir = root.resolve("config");
        Yaml yaml = new Yaml();
        try {
            Map<String, Object> defaults = yaml.load(Files.readString(configDir.resolve("default.yaml")));
            Path envFile = configDir.resolve("environments").resolve(env + ".yaml");
            Map<String, Object> envYaml = Files.exists(envFile)
                    ? yaml.load(Files.readString(envFile))
                    : new HashMap<>();
            merged = deepMerge(defaults, envYaml);
            @SuppressWarnings("unchecked")
            Map<String, Object> automation = (Map<String, Object>) merged.computeIfAbsent("automation", k -> new HashMap<>());
            automation.put("backend", System.getenv().getOrDefault("AUTO_BACKEND", "playwright"));
            automation.put("headless", "true".equalsIgnoreCase(System.getenv().getOrDefault("AUTO_HEADLESS", "false")));
        } catch (IOException e) {
            throw new RuntimeException(e);
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> deepMerge(Map<String, Object> a, Map<String, Object> b) {
        Map<String, Object> out = new HashMap<>(a);
        for (Map.Entry<String, Object> e : b.entrySet()) {
            if (e.getValue() instanceof Map && out.get(e.getKey()) instanceof Map) {
                out.put(e.getKey(), deepMerge((Map<String, Object>) out.get(e.getKey()), (Map<String, Object>) e.getValue()));
            } else {
                out.put(e.getKey(), e.getValue());
            }
        }
        return out;
    }

    public String getBaseUrl() {
        Object v = merged.get("baseUrl");
        return v != null ? v.toString() : "https://example.com";
    }

    @SuppressWarnings("unchecked")
    public boolean isHeadless() {
        Map<String, Object> automation = (Map<String, Object>) merged.get("automation");
        return automation != null && Boolean.TRUE.equals(automation.get("headless"));
    }

    public String getBackend() {
        return System.getenv().getOrDefault("AUTO_BACKEND", "playwright");
    }
}
