package com.watermanagement.entity;

import com.watermanagement.user.User;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "water_usage_logs", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"meter_id", "reading_date"})
})
public class WaterUsageLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "meter_id", nullable = false)
    private WaterMeter meter;

    @Column(name = "reading_date", nullable = false)
    private LocalDate readingDate;

    @Column(name = "meter_reading_kl", nullable = false, precision = 10, scale = 2)
    private BigDecimal meterReadingKl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recorded_by")
    private User recordedBy;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    protected WaterUsageLog() {}

    public WaterUsageLog(WaterMeter meter, LocalDate readingDate, BigDecimal meterReadingKl, User recordedBy) {
        this.meter = meter;
        this.readingDate = readingDate;
        this.meterReadingKl = meterReadingKl;
        this.recordedBy = recordedBy;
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

    public WaterMeter getMeter() {
        return meter;
    }

    public void setMeter(WaterMeter meter) {
        this.meter = meter;
    }

    public LocalDate getReadingDate() {
        return readingDate;
    }

    public void setReadingDate(LocalDate readingDate) {
        this.readingDate = readingDate;
    }

    public BigDecimal getMeterReadingKl() {
        return meterReadingKl;
    }

    public void setMeterReadingKl(BigDecimal meterReadingKl) {
        this.meterReadingKl = meterReadingKl;
    }

    public User getRecordedBy() {
        return recordedBy;
    }

    public void setRecordedBy(User recordedBy) {
        this.recordedBy = recordedBy;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
