package com.amperfume.api.service;

import com.amperfume.api.config.AppProperties;
import com.amperfume.api.dto.response.FileUploadResponse;
import com.amperfume.api.exception.BadRequestException;
import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
@Slf4j
public class FileStorageService {

    private final Cloudinary cloudinary;
    private final AppProperties props;

    /** Same as the multipart limit in application.yml, checked again in case that setting changes. */
    static final long MAX_BYTES = 10L * 1024 * 1024;

    /** The only places a picture can be stored. */
    private static final Pattern FOLDER = Pattern.compile("proofs|products(/[a-z0-9][a-z0-9_-]{0,63})?");

    public FileUploadResponse upload(MultipartFile file, String subfolder) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File is required");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BadRequestException("The image is too large");
        }
        if (subfolder == null || !FOLDER.matcher(subfolder).matches()) {
            throw new BadRequestException("Unknown upload folder");
        }
        byte[] image;
        try {
            image = ImageCleaner.clean(file.getBytes());
        } catch (IOException ex) {
            throw new BadRequestException("The file could not be read");
        }
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> result = cloudinary.uploader().upload(image,
                    ObjectUtils.asMap(
                            "folder", props.getCloudinary().getFolder() + "/" + subfolder,
                            "public_id", UUID.randomUUID().toString(),
                            "resource_type", "image",
                            "overwrite", false
                    ));
            return new FileUploadResponse(
                    str(result, "secure_url"),
                    str(result, "public_id"),
                    str(result, "format"),
                    asInt(result.get("width")),
                    asInt(result.get("height")),
                    asLong(result.get("bytes"))
            );
        } catch (IOException | RuntimeException ex) {
            // Cloudinary reports refusals as RuntimeException. The caller gets the general 500 answer, without its text.
            throw new IllegalStateException("Image storage failed", ex);
        }
    }

    public void delete(String publicId) {
        if (publicId == null || publicId.isBlank()) return;
        try {
            // "invalidate" also removes the copies kept by the delivery network.
            cloudinary.uploader().destroy(publicId, ObjectUtils.asMap("invalidate", true));
        } catch (IOException | RuntimeException ex) {
            log.warn("Could not delete a stored image", ex);
        }
    }

    private static String str(Map<String, Object> m, String k) {
        Object v = m.get(k);
        return v == null ? null : v.toString();
    }
    private static Integer asInt(Object v) {
        return v == null ? null : ((Number) v).intValue();
    }
    private static Long asLong(Object v) {
        return v == null ? null : ((Number) v).longValue();
    }
}
