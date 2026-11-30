package csit321g10.b1t1.shimmerandshield.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "progress_updates")
public class ProgressUpdateEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "update_id")
    private Long updateId;

    // FK -> booking.booking_id : "tracked by"
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    private BookingEntity booking;

    // FK -> users.user_id (role STAFF) : "updates stage (staff)"
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "updated_by", nullable = false)
    private UserEntity updatedBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ProgressStage stage;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public ProgressUpdateEntity() {
    }

    public ProgressUpdateEntity(BookingEntity booking, UserEntity updatedBy, ProgressStage stage) {
        this.booking = booking;
        this.updatedBy = updatedBy;
        this.stage = stage;
    }

    // updated_at is set automatically on insert and on every update
    @PrePersist
    @PreUpdate
    void touch() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getUpdateId() { return updateId; }
    public void setUpdateId(Long updateId) { this.updateId = updateId; }

    public BookingEntity getBooking() { return booking; }
    public void setBooking(BookingEntity booking) { this.booking = booking; }

    public UserEntity getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(UserEntity updatedBy) { this.updatedBy = updatedBy; }

    public ProgressStage getStage() { return stage; }
    public void setStage(ProgressStage stage) { this.stage = stage; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
