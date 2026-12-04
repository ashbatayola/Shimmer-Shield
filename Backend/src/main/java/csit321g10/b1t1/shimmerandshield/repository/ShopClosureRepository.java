package csit321g10.b1t1.shimmerandshield.repository;

import csit321g10.b1t1.shimmerandshield.entity.ShopClosureEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ShopClosureRepository extends JpaRepository<ShopClosureEntity, Long> {

    boolean existsByClosureDate(LocalDate closureDate);

    boolean existsByClosureDateAndClosureIdNot(LocalDate closureDate, Long closureId);

    List<ShopClosureEntity> findAllByOrderByClosureDateAsc();

    List<ShopClosureEntity> findByClosureDateBetweenOrderByClosureDateAsc(LocalDate from, LocalDate to);
}
