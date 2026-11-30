package csit321g10.b1t1.shimmerandshield.config;

import csit321g10.b1t1.shimmerandshield.entity.ServiceEntity;
import csit321g10.b1t1.shimmerandshield.repository.ServiceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class ServiceCatalogInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ServiceCatalogInitializer.class);

    private record Item(String name, String description, String price) {
    }

    private static final List<Item> CATALOG = List.of(
            new Item("Titanium Coating",
                    "2-layer protective paint coating with a 2-year warranty and 7-year lifespan, "
                            + "plus all 10 prep, polish, and accessory freebies.",
                    "3800.00"),
            new Item("Hikaru Coating",
                    "4-layer heavy-duty paint coating with a 3-year warranty and 9-year lifespan, "
                            + "plus all 10 prep, polish, and accessory freebies.",
                    "5700.00"),
            new Item("JP Ceramic Crystal Coating",
                    "3-layer paint coating with a 2-year warranty and 5-year lifespan, "
                            + "plus all 17 detailing, paint correction, and coating freebies.",
                    "17575.00"),
            new Item("JP Premium Platinum Coating",
                    "4-layer paint coating with a 3-year warranty, 7-year lifespan, "
                            + "free full recoat after 3 years, free 1x repainted panel recoat.",
                    "20000.00"),
            new Item("JP Graphene Coating",
                    "4-layer 10H hardness coating with a 3-year warranty, 7-year lifespan, "
                            + "free full recoat after 3 years, free 1x repainted panel recoat.",
                    "21000.00")
    );

    private final ServiceRepository serviceRepository;

    public ServiceCatalogInitializer(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
    
        for (Item item : CATALOG) {
            ServiceEntity existing = serviceRepository
                    .findByServiceNameContainingIgnoreCase(item.name())
                    .stream()
                    .filter(s -> s.getServiceName().equalsIgnoreCase(item.name()))
                    .findFirst()
                    .orElse(null);

            BigDecimal price = new BigDecimal(item.price());

            if (existing == null) {
                serviceRepository.save(new ServiceEntity(item.name(), item.description(), price));
                log.info("Added service: {}", item.name());
            } else {
                existing.setDescription(item.description());
                existing.setPrice(price);
                serviceRepository.save(existing);
            }
        }

        // 3: remove services that are not in the catalog anymore
        for (ServiceEntity service : serviceRepository.findAll()) {
            boolean inCatalog = CATALOG.stream()
                    .anyMatch(item -> item.name().equalsIgnoreCase(service.getServiceName()));
            if (inCatalog) {
                continue;
            }
            try {
                serviceRepository.delete(service);
                log.info("Removed old service: {}", service.getServiceName());
            } catch (Exception e) {
                // a booking still uses this service, so the database refuses to delete it
                log.warn("Could not remove old service '{}' because bookings still use it.",
                        service.getServiceName());
            }
        }
    }
}