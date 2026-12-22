package com.gym.manager.repositories;

import com.gym.manager.models.ShopOrder;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ShopOrderRepository extends MongoRepository<ShopOrder, String> {
    Optional<ShopOrder> findByCode(String code);
    List<ShopOrder> findAllByOrderByCreatedAtDesc();
}
