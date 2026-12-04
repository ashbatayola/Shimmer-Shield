package csit321g10.b1t1.shimmerandshield.controller;

import csit321g10.b1t1.shimmerandshield.dto.ServiceResponse;
import csit321g10.b1t1.shimmerandshield.service.ServiceService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/services")
public class ServiceController {

    private final ServiceService serviceService;

    public ServiceController(ServiceService serviceService) {
        this.serviceService = serviceService;
    }

    // GET /api/services  or  GET /api/services?search=coating
    @GetMapping
    public List<ServiceResponse> getAll(@RequestParam(required = false) String search) {
        return serviceService.findAll(search);
    }

    // GET /api/services/{id}
    @GetMapping("/{id}")
    public ServiceResponse getById(@PathVariable Long id) {
        return serviceService.findById(id);
    }
}