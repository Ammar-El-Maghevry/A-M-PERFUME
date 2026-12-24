package com.amperfume.api.service;

import com.amperfume.api.config.AppProperties;
import com.amperfume.api.exception.BadRequestException;
import com.cloudinary.Cloudinary;
import com.cloudinary.Uploader;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockMultipartFile;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.MemoryCacheImageOutputStream;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Map;
import java.util.zip.CRC32;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class UploadFileStorageTest {

    private final Cloudinary cloudinary = mock(Cloudinary.class);
    private final Uploader uploader = mock(Uploader.class);
    private final FileStorageService service = new FileStorageService(cloudinary, new AppProperties());

    @BeforeEach
    void stubCloudinary() throws Exception {
        when(cloudinary.uploader()).thenReturn(uploader);
        when(uploader.upload(any(), anyMap())).thenReturn(Map.of("secure_url", "https://cdn.test/a.jpg", "public_id", "a"));
    }

    /** 40×20, red on the left and blue on the right. */
    private static byte[] picture(String format) throws Exception {
        BufferedImage image = new BufferedImage(40, 20, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        g.setColor(Color.RED);
        g.fillRect(0, 0, 20, 20);
        g.setColor(Color.BLUE);
        g.fillRect(20, 0, 20, 20);
        g.dispose();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, format, out);
        return out.toByteArray();
    }

    /** Adds an EXIF block holding only the given orientation, followed by some text. */
    private static byte[] withExif(byte[] jpeg, int orientation, String text) {
        byte[] note = text.getBytes(StandardCharsets.ISO_8859_1);
        ByteBuffer exif = ByteBuffer.allocate(36 + note.length);
        exif.putShort((short) 0xffe1).putShort((short) (34 + note.length)).put("Exif\0\0".getBytes(StandardCharsets.ISO_8859_1));
        exif.put((byte) 'M').put((byte) 'M').putShort((short) 42).putInt(8).putShort((short) 1);
        exif.putShort((short) 0x0112).putShort((short) 3).putInt(1).putShort((short) orientation).putShort((short) 0);
        exif.putInt(0).put(note);
        return ByteBuffer.allocate(jpeg.length + exif.capacity())
                .put(jpeg, 0, 2).put(exif.array()).put(jpeg, 2, jpeg.length - 2).array();
    }

    private void send(byte[] data, String folder) {
        service.upload(new MockMultipartFile("file", "../../x.html", "image/png", data), folder);
    }

    private byte[] stored() throws Exception {
        ArgumentCaptor<Object> sent = ArgumentCaptor.forClass(Object.class);
        verify(uploader).upload(sent.capture(), anyMap());
        return (byte[]) sent.getValue();
    }

    @Test
    void storesUnderARandomNameWithoutOverwriting() throws Exception {
        send(picture("jpeg"), "products/am-001");
        @SuppressWarnings("unchecked")
        ArgumentCaptor<Map<String, Object>> options = ArgumentCaptor.forClass(Map.class);
        verify(uploader).upload(any(), options.capture());
        assertThat(options.getValue()).containsEntry("folder", "amperfume/products/am-001").containsEntry("overwrite", false);
        assertThat((String) options.getValue().get("public_id")).matches("[0-9a-f-]{36}");
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "other", "../products", "products/../proofs", "products/a/b", "proofs/x", "/proofs", "products/", "proofs\n"})
    void refusesFoldersOutsideTheList(String folder) throws Exception {
        byte[] data = picture("png");
        assertThatThrownBy(() -> send(data, folder)).isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> send(data, null)).isInstanceOf(BadRequestException.class);
        verifyNoInteractions(uploader);
    }

    @Test
    void refusesContentThatIsNotAPictureWhateverIsClaimed() {
        for (String text : new String[]{"<svg/>", "<html></html>", "GIF89a......", "%PDF-1.7 ...."}) {
            assertThatThrownBy(() -> send(text.getBytes(StandardCharsets.UTF_8), "proofs")).isInstanceOf(BadRequestException.class);
        }
        assertThatThrownBy(() -> send(new byte[(int) FileStorageService.MAX_BYTES + 1], "proofs")).isInstanceOf(BadRequestException.class);
        verifyNoInteractions(uploader);
    }

    @ParameterizedTest
    @ValueSource(strings = {"jpeg", "png"})
    void refusesCutOffPictures(String format) throws Exception {
        byte[] data = picture(format);
        for (int length : new int[]{4, 12, 40, data.length / 2, data.length * 3 / 4}) {
            assertThatThrownBy(() -> send(Arrays.copyOf(data, length), "proofs")).isInstanceOf(BadRequestException.class);
        }
        verifyNoInteractions(uploader);
    }

    @Test
    void refusesHugeDimensionsBeforeDecoding() throws Exception {
        byte[] png = picture("png");
        ByteBuffer header = ByteBuffer.wrap(png);
        header.putInt(16, 60000).putInt(20, 60000);
        CRC32 crc = new CRC32();
        crc.update(png, 12, 17);
        header.putInt(29, (int) crc.getValue());
        assertThatThrownBy(() -> send(png, "proofs")).isInstanceOf(BadRequestException.class).hasMessage("The image is too large");
        verifyNoInteractions(uploader);
    }

    @Test
    void refusesAJpegDrawnInTooManyPasses() throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageWriter writer = ImageIO.getImageWritersByFormatName("jpeg").next();
        try (var stream = new MemoryCacheImageOutputStream(out)) {
            writer.setOutput(stream);
            ImageWriteParam param = writer.getDefaultWriteParam();
            param.setProgressiveMode(ImageWriteParam.MODE_DEFAULT);
            writer.write(null, new IIOImage(ImageIO.read(new ByteArrayInputStream(picture("jpeg"))), null, null), param);
        } finally {
            writer.dispose();
        }
        byte[] progressive = out.toByteArray();
        assertThat(ImageCleaner.passes(progressive)).isBetween(2, ImageCleaner.MAX_PASSES);
        send(progressive, "proofs");
        verify(uploader).upload(any(), anyMap());

        int end = progressive.length - 2;
        int last = end - 1;
        while ((progressive[last] & 0xff) != 0xff || (progressive[last + 1] & 0xff) != 0xda) last--;
        // A stray byte before each pass: the decoder skips it, so the count must too.
        ByteBuffer many = ByteBuffer.allocate(progressive.length + 50 * (end - last + 1)).put(progressive, 0, end);
        for (int n = 0; n < 50; n++) many.put((byte) 1).put(progressive, last, end - last);
        many.put(progressive, end, 2);
        assertThat(ImageCleaner.passes(many.array())).isEqualTo(ImageCleaner.passes(progressive) + 50);
        // Refused by the count, before any pass is decoded.
        assertThatThrownBy(() -> send(many.array(), "proofs")).isInstanceOf(BadRequestException.class).hasMessage("The image is too complex");
        verify(uploader).upload(any(), anyMap());
    }

    @ParameterizedTest
    @ValueSource(strings = {"jpeg", "png"})
    void dropsBytesAddedAfterThePicture(String format) throws Exception {
        byte[] data = picture(format);
        byte[] extra = "HIDDEN-PART".getBytes(StandardCharsets.ISO_8859_1);
        send(ByteBuffer.allocate(data.length + extra.length).put(data).put(extra).array(), "proofs");
        assertThat(new String(stored(), StandardCharsets.ISO_8859_1)).doesNotContain("HIDDEN-PART");
    }

    @Test
    void dropsMetadataButKeepsThePictureUpright() throws Exception {
        send(withExif(picture("jpeg"), 6, "GPS 18.07,-15.95"), "proofs");
        byte[] kept = stored();
        assertThat(new String(kept, StandardCharsets.ISO_8859_1)).doesNotContain("GPS").doesNotContain("Exif");
        BufferedImage image = ImageIO.read(new ByteArrayInputStream(kept));
        assertThat(new int[]{image.getWidth(), image.getHeight()}).containsExactly(20, 40);
        // Orientation 6 is a quarter turn clockwise: the left side becomes the top.
        assertThat(new Color(image.getRGB(10, 5)).getRed()).isGreaterThan(200);
        assertThat(new Color(image.getRGB(10, 35)).getBlue()).isGreaterThan(200);
    }

    @Test
    void doesNotPassOnStorageErrorText() throws Exception {
        when(uploader.upload(any(), anyMap())).thenThrow(new RuntimeException("internal detail"));
        byte[] data = picture("jpeg");
        assertThatThrownBy(() -> send(data, "proofs"))
                .isInstanceOf(IllegalStateException.class).hasMessage("Image storage failed");
    }

    @Test
    void deleteClearsCachedCopies() throws Exception {
        service.delete("amperfume/proofs/a");
        verify(uploader).destroy("amperfume/proofs/a", Map.of("invalidate", true));
    }
}
