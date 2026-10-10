package com.watermanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "bulk_water_purchases")
public class BulkWaterPurchase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "apartment_id", nullable = false)
    private Apartment apartment;

    @Column(name = "purchase_date", nullable = false)
    private LocalDate purchaseDate;

    @Column(name = "volume_kl", nullable = false, precision = 10, scale = 2)
    private BigDecimal volumeKl;

    @Column(name = "total_cost", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalCost;

    @Column(name = "source_type", nullable = false, length = 50)
    private String sourceType;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    protected BulkWaterPurchase() {}

    public BulkWaterPurchase(Apartment apartment, LocalDate purchaseDate, BigDecimal volumeKl, BigDecimal totalCost, String sourceType) {
        this.apartment = apartment;
        this.purchaseDate = purchaseDate;
        this.volumeKl = volumeKl;
        this.totalCost = totalCost;
        this.sourceType = sourceType;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }
    }

    public Long getId() { return id; }
    @com.fasterxml.jackson.annotation.JsonIgnore
    public Apartment getApartment() { return apartment; }
    public void setApartment(Apartment apartment) { this.apartment = apartment; }
    public LocalDate getPurchaseDate() { return purchaseDate; }
    public void setPurchaseDate(LocalDate purchaseDate) { this.purchaseDate = purchaseDate; }
    public BigDecimal getVolumeKl() { return volumeKl; }
    public void setVolumeKl(BigDecimal volumeKl) { this.volumeKl = volumeKl; }
    public BigDecimal getTotalCost() { return totalCost; }
    public void setTotalCost(BigDecimal totalCost) { this.totalCost = totalCost; }
    public String getSourceType() { return sourceType; }
    public void setSourceType(String sourceType) { this.sourceType = sourceType; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
