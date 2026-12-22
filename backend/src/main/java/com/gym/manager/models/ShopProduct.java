package com.gym.manager.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

/** image is the name of a photo in frontend/src/landing/images. */
@Document(collection = "shop_products")
public record ShopProduct(@Id String id, String name, String category, double price, Double oldPrice,
                          int stock, String description, List<String> features, String image) {}
