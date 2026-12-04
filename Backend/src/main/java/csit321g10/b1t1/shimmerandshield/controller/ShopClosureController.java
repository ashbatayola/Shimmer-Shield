package csit321g10.b1t1.shimmerandshield.controller;

import csit321g10.b1t1.shimmerandshield.dto.ShopClosureRequest;
import csit321g10.b1t1.shimmerandshield.dto.ShopClosureResponse;
import csit321g10.b1t1.shimmerandshield.service.ShopClosureService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shop-closures")
public class ShopClosureController {

    private final ShopClosureService closureService;

    public ShopClosureController(ShopClosureService closureService) {
        this.closureService = closureService;
    }

    // POST /api/shop-closures   (close a day)
    @PostMapping
    public ResponseEntity<ShopClosureResponse> create(@Valid @RequestBody ShopClosureRequest request) {
        ShopClosureResponse created = closureService.create(request);
        return ResponseEntity.created(URI.create("/api/shop-closures/" + created.closureId())).body(created);
    }

    // GET /api/shop-closures   or   ?from=2026-12-01&to=2026-12-31  (the month shown in the calendar)
    @GetMapping
    public List<ShopClosureResponse> getAll(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return closureService.findAll(from, to);
    }

    // GET /api/shop-closures/{id}
    @GetMapping("/{id}")
    public ShopClosureResponse getById(@PathVariable Long id) {
        return closureService.findById(id);
    }

    // PUT /api/shop-closures/{id}
    @PutMapping("/{id}")
    public ShopClosureResponse update(@PathVariable Long id, @Valid @RequestBody ShopClosureRequest request) {
        return closureService.update(id, request);
    }

    // DELETE /api/shop-closures/{id}   (reopen the day)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        closureService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
