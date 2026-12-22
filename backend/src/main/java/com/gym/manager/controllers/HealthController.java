package com.gym.manager.controllers;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private volatile boolean ready;

    /** Fires after DataSeeder has finished, so "UP" means the demo data is there too. */
    @EventListener(ApplicationReadyEvent.class)
    public void markReady() {
        ready = true;
    }

    @GetMapping
    public ResponseEntity<?> healthCheck() {
        return ResponseEntity.status(ready ? 200 : 503).body(Map.of(
                "status", ready ? "UP" : "STARTING",
                "app", "Gym Manager & Member Retention API",
                "timestamp", LocalDateTime.now().toString()
        ));
    }
}
