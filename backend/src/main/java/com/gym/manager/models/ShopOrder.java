package com.gym.manager.models;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

/** Cash-on-delivery shop order. Status: Placed, Packed, Shipped, Delivered or Cancelled. */
@Document(collection = "shop_orders")
public record ShopOrder(@Id String id, @Indexed(unique = true) String code, String name, String phone, String address,
                        List<Line> items, double total, String status, LocalDateTime createdAt) {

    public record Line(String productId, String name, double price, int quantity) {}

    public ShopOrder withStatus(String newStatus) {
        return new ShopOrder(id, code, name, phone, address, items, total, newStatus, createdAt);
    }
}
