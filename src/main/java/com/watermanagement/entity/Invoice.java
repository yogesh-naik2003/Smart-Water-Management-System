package com.watermanagement.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Entity
@Table(name = "invoices")
public class Invoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "billing_cycle_id", nullable = false)
    private BillingCycle billingCycle;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "household_id", nullable = false)
    private Household household;

    @Column(name = "metered_consumption_kl", nullable = false, precision = 10, scale = 2)
    private BigDecimal meteredConsumptionKl = BigDecimal.ZERO;

    @Column(name = "base_charge", nullable = false, precision = 12, scale = 2)
    private BigDecimal baseCharge = BigDecimal.ZERO;

    @Column(name = "shared_area_charge", nullable = false, precision = 12, scale = 2)
    private BigDecimal sharedAreaCharge = BigDecimal.ZERO;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal adjustments = BigDecimal.ZERO;

    @Column(name = "total_amount", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount = BigDecimal.ZERO;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    protected Invoice() {}

    public Invoice(BillingCycle billingCycle, Household household) {
        this.billingCycle = billingCycle;
        this.household = household;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = OffsetDateTime.now();
        }
    }

    public Long getId() { return id; }
    public BillingCycle getBillingCycle() { return billingCycle; }
    public void setBillingCycle(BillingCycle billingCycle) { this.billingCycle = billingCycle; }
    public Household getHousehold() { return household; }
    public void setHousehold(Household household) { this.household = household; }
    public BigDecimal getMeteredConsumptionKl() { return meteredConsumptionKl; }
    public void setMeteredConsumptionKl(BigDecimal meteredConsumptionKl) { this.meteredConsumptionKl = meteredConsumptionKl; }
    public BigDecimal getBaseCharge() { return baseCharge; }
    public void setBaseCharge(BigDecimal baseCharge) { this.baseCharge = baseCharge; }
    public BigDecimal getSharedAreaCharge() { return sharedAreaCharge; }
    public void setSharedAreaCharge(BigDecimal sharedAreaCharge) { this.sharedAreaCharge = sharedAreaCharge; }
    public BigDecimal getAdjustments() { return adjustments; }
    public void setAdjustments(BigDecimal adjustments) { this.adjustments = adjustments; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
}
