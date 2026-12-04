package csit321g10.b1t1.shimmerandshield.dto;

import csit321g10.b1t1.shimmerandshield.entity.ShopClosureEntity;

import java.time.LocalDate;

public record ShopClosureResponse(Long closureId, Long staffId, String staffName, LocalDate closureDate) {

    public static ShopClosureResponse from(ShopClosureEntity c) {
        return new ShopClosureResponse(
                c.getClosureId(),
                c.getStaff().getUserId(),
                c.getStaff().getFullName(),
                c.getClosureDate());
    }
}
