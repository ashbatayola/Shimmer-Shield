package csit321g10.b1t1.shimmerandshield.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;


@Component
public class BookingSlotIndexInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(BookingSlotIndexInitializer.class);
    private static final String INDEX_NAME = "uq_booking_active_slot";

    private final DataSource dataSource;

    public BookingSlotIndexInitializer(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) {
        try (Connection connection = dataSource.getConnection()) {
            if (!"MySQL".equalsIgnoreCase(connection.getMetaData().getDatabaseProductName())) {
                log.info("Skipping {}: only supported on MySQL", INDEX_NAME);
                return;
            }
            if (indexExists(connection)) {
                return;
            }
            try (Statement statement = connection.createStatement()) {
                statement.execute("CREATE UNIQUE INDEX " + INDEX_NAME
                        + " ON booking (booking_date, time_slot, (CASE WHEN status = 'CONFIRMED' THEN 1 END))");
                log.info("Created unique index {} (one active booking per date + time slot)", INDEX_NAME);
            }
        } catch (Exception e) {
            log.warn("Could not create unique index {} (needs MySQL 8.0.13+, and no duplicate active slots). "
                    + "The service-level slot check still applies. Reason: {}", INDEX_NAME, e.getMessage());
        }
    }

    private boolean indexExists(Connection connection) throws Exception {
        String sql = "SELECT COUNT(*) FROM information_schema.statistics "
                + "WHERE table_schema = DATABASE() AND table_name = 'booking' AND index_name = ?";
        try (PreparedStatement ps = connection.prepareStatement(sql)) {
            ps.setString(1, INDEX_NAME);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() && rs.getInt(1) > 0;
            }
        }
    }
}
