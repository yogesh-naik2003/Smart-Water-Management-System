package com.watermanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "tariff_plans")
public class TariffPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "apartment_id", nullable = false)
    private Apartment apartment;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "rate_per_kl", nullable = false, precision = 10, scale = 2)
    private BigDecimal ratePerKl; // Base rate for tier 1

    @Column(name = "tier1_limit_kl", nullable = false, precision = 10, scale = 2)
    private BigDecimal tier1LimitKl = new BigDecimal("10.00");

    @Column(name = "tier2_rate_per_kl", nullable = false, precision = 10, scale = 2)
    private BigDecimal tier2RatePerKl = BigDecimal.ZERO;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    protected TariffPlan() {}

    public TariffPlan(Apartment apartment, String name, BigDecimal ratePerKl) {
        this.apartment = apartment;
        this.name = name;
        this.ratePerKl = ratePerKl;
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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getRatePerKl() {
        return ratePerKl;
    }

    public void setRatePerKl(BigDecimal ratePerKl) {
        this.ratePerKl = ratePerKl;
    }

    public BigDecimal getTier1LimitKl() {
        return tier1LimitKl;
    }

    public void setTier1LimitKl(BigDecimal tier1LimitKl) {
        this.tier1LimitKl = tier1LimitKl;
    }

    public BigDecimal getTier2RatePerKl() {
        return tier2RatePerKl;
    }

    public void setTier2RatePerKl(BigDecimal tier2RatePerKl) {
        this.tier2RatePerKl = tier2RatePerKl;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
