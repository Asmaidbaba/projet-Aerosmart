package com.Aeroport.gestion_aeroport.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "passengers")
public class passager {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long passengerId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "civilite", nullable = false, length = 10)
    private String civilite;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "email", nullable = false, length = 150)
    private String email;

    @Column(name = "telephone", length = 20)
    private String telephone;

    @Column(name = "code_pays", length = 5)
    private String codePays;

    @Column(name = "seat_number", nullable = false, length = 10)
    private String seatNumber;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // ✅ Constructeur sans argument (obligatoire pour JPA)
    public passager() {
    }

    // ✅ Constructeur avec paramètres
    public passager(Long userId, String civilite, String name, String email,
                    String telephone, String codePays, String seatNumber) {
        this.userId = userId;
        this.civilite = civilite;
        this.name = name;
        this.email = email;
        this.telephone = telephone;
        this.codePays = codePays;
        this.seatNumber = seatNumber;
        this.createdAt = LocalDateTime.now();
    }

    // Getters et Setters
    public Long getPassengerId() { return passengerId; }
    public void setPassengerId(Long passengerId) { this.passengerId = passengerId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getCivilite() { return civilite; }
    public void setCivilite(String civilite) { this.civilite = civilite; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }

    public String getCodePays() { return codePays; }
    public void setCodePays(String codePays) { this.codePays = codePays; }

    public String getSeatNumber() { return seatNumber; }
    public void setSeatNumber(String seatNumber) { this.seatNumber = seatNumber; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
