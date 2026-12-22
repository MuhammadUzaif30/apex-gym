package com.gym.manager.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/** type is CONTACT or NEWSLETTER. */
@Document(collection = "contact_messages")
public record ContactMessage(@Id String id, String type, String name, String email, String message,
                             boolean handled, LocalDateTime createdAt) {}
