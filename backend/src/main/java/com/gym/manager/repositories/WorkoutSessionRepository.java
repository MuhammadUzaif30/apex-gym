package com.gym.manager.repositories;

import com.gym.manager.models.WorkoutSession;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface WorkoutSessionRepository extends MongoRepository<WorkoutSession, String> {
    List<WorkoutSession> findByMemberIdOrderByCreatedAtDesc(String memberId);
}
