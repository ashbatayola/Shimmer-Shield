package csit321g10.b1t1.shimmerandshield.service;

import java.time.LocalDate;

public interface BookingDateBlocker {

    boolean isBlocked(LocalDate date);
}
