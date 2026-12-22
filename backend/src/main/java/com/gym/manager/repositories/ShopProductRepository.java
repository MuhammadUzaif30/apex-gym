package com.gym.manager.repositories;

import com.gym.manager.models.ShopProduct;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ShopProductRepository extends MongoRepository<ShopProduct, String> {}
