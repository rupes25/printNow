package com.printNOW.owner.repository;

import com.printNOW.owner.model.Shop;
import com.printNOW.owner.model.ShopStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ShopRepository extends JpaRepository<Shop,String> {
    List<Shop> findByOwnerIdOrderByCreatedAtDesc(String ownerId);
    List<Shop> findByStatusInfoOrderByCreatedAtDesc(ShopStatus statusInfo);
}
