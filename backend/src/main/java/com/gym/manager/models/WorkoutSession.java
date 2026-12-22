package com.gym.manager.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/** One Rep Counter session. formScore is the percentage of reps done with full range. */
@Document(collection = "workout_sessions")
public record WorkoutSession(@Id String id, @Indexed String memberId, String exercise, int reps,
                             int durationSeconds, int formScore, LocalDateTime createdAt) {}
