package com.watermanagement.entity;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "households", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"apartment_id", "house_number"})
})
public class Household {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "apartment_id", nullable = false)
    private Apartment apartment;

    @Column(name = "house_number", nullable = false, length = 30)
    private String houseNumber;

    @Column(name = "area_sqft", precision = 10, scale = 2)
    private java.math.BigDecimal areaSqft = new java.math.BigDecimal("1000.00");

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    protected Household() {}

    public Household(Apartment apartment, String houseNumber) {
        this.apartment = apartment;
        this.houseNumber = houseNumber;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public Apartment getApartment() {
        return apartment;
    }

    public void setApartment(Apartment apartment) {
        this.apartment = apartment;
    }

    public String getHouseNumber() {
        return houseNumber;
    }

    public void setHouseNumber(String houseNumber) {
        this.houseNumber = houseNumber;
    }

    public java.math.BigDecimal getAreaSqft() {
        return areaSqft;
    }

    public void setAreaSqft(java.math.BigDecimal areaSqft) {
        this.areaSqft = areaSqft;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
