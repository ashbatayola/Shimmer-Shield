package csit321g10.b1t1.shimmerandshield.controller;

import csit321g10.b1t1.shimmerandshield.exception.BadRequestException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/uploads")
public class UploadController {

    // POST /api/uploads  (form-data, key: file)
    @PostMapping
    public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
        if (file.isEmpty()) {
            throw new BadRequestException("Please choose a photo");
        }

        String type = file.getContentType();
        if (type == null || !type.startsWith("image/")) {
            throw new BadRequestException("Only image files are allowed");
        }

        // keep the file extension (.jpg, .png) if it looks normal
        String original = file.getOriginalFilename();
        String ext = "";
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf("."));
        }
        if (!ext.matches("\\.[A-Za-z0-9]{1,5}")) {
            ext = "";
        }

        // random name so two photos never share a name
        String filename = UUID.randomUUID() + ext;

        Path folder = Paths.get("uploads");
        Files.createDirectories(folder);
        Files.copy(file.getInputStream(), folder.resolve(filename));

        String url = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/uploads/")
                .path(filename)
                .toUriString();

        return Map.of("url", url);
    }
}