package csit321g10.b1t1.shimmerandshield.entity;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(name = "shop_closure")
public class ShopClosureEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "closure_id")
    private Long closureId;

    // FK -> users.user_id (role STAFF) : "closes a day (staff)"
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "staff_id", nullable = false)
    private UserEntity staff;

    // one closure per day
    @Column(name = "closure_date", nullable = false, unique = true)
    private LocalDate closureDate;

    public ShopClosureEntity() {
    }

    public ShopClosureEntity(UserEntity staff, LocalDate closureDate) {
        this.staff = staff;
        this.closureDate = closureDate;
    }

    public Long getClosureId() { return closureId; }
    public void setClosureId(Long closureId) { this.closureId = closureId; }

    public UserEntity getStaff() { return staff; }
    public void setStaff(UserEntity staff) { this.staff = staff; }

    public LocalDate getClosureDate() { return closureDate; }
    public void setClosureDate(LocalDate closureDate) { this.closureDate = closureDate; }
}
