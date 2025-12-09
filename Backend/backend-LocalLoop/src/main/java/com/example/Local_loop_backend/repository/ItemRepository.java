package com.example.Local_loop_backend.repository;

import com.example.Local_loop_backend.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.*;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    List<Item> findByNameContainingIgnoreCase(String name);
    List<Item> findByOwnerEmail(String email);
    List<Item> findByCategoryIgnoreCase(String category);
    
    @EntityGraph(attributePaths = {"owner"})
    @Query("SELECT i FROM Item i WHERE i.id = :id")
    Optional<Item> findByIdWithOwner(@Param("id") Long id);

}
