package csit321g10.b1t1.shimmerandshield.dto;

import java.time.LocalDate;
import java.util.List;

/** every slot is OPEN, TAKEN or CLOSED. */
public record SlotAvailabilityResponse(LocalDate date, boolean shopClosed, List<Slot> slots) {

    public enum State {
        OPEN,
        TAKEN,
        CLOSED
    }

    public record Slot(String timeSlot, State status) {
    }
}
