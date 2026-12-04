package csit321g10.b1t1.shimmerandshield.config;

import java.util.List;
import java.util.Optional;

public final class TimeSlots {

    public static final List<String> ALL = List.of(
            "8:00 AM",
            "10:00 AM",
            "12:00 PM",
            "2:00 PM",
            "4:00 PM");

    private TimeSlots() {
    }

    public static Optional<String> canonical(String input) {
        if (input == null) {
            return Optional.empty();
        }
        String wanted = input.trim().replaceAll("\\s+", " ");
        return ALL.stream().filter(s -> s.equalsIgnoreCase(wanted)).findFirst();
    }
}
