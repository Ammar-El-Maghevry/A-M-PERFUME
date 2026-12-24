package com.amperfume.api.repository;

import com.amperfume.api.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    List<OrderItem> findByOrderId(Long orderId);

    /** Takes stock in one step that the database checks, so two orders can never sell the same last bottle. Returns 0 if there is not enough. */
    @Modifying
    @Query("update Product p set p.stock = p.stock - :quantity where p.id = :productId and p.active = true and p.stock >= :quantity")
    int takeStock(@Param("productId") Long productId, @Param("quantity") int quantity);

    @Modifying
    @Query("update Product p set p.stock = p.stock + :quantity where p.id = :productId")
    int returnStock(@Param("productId") Long productId, @Param("quantity") int quantity);
}
