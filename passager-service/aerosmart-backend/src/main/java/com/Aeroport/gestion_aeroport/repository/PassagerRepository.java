package com.Aeroport.gestion_aeroport.repository;

import com.Aeroport.gestion_aeroport.entity.passager;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PassagerRepository extends JpaRepository<passager, Long> {

    // Trouver tous les passagers d'un utilisateur
    List<passager> findByUserId(Long userId);

    // Chercher par email
    Optional<passager> findByEmail(String email);
}
