package com.amperfume.api.service;

import com.amperfume.api.exception.BadRequestException;

import javax.imageio.IIOImage;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.ImageWriteParam;
import javax.imageio.ImageWriter;
import javax.imageio.stream.MemoryCacheImageInputStream;
import javax.imageio.stream.MemoryCacheImageOutputStream;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.geom.AffineTransform;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Decodes an uploaded picture and writes it again, so that only its pixels are kept. The format is decided from the
 * content. Location, camera details and any bytes hidden around the picture do not survive.
 */
final class ImageCleaner {

    static final int MAX_SIDE = 8000;
    static final long MAX_PIXELS = 16_000_000;
    /** A JPEG can draw its picture again and again in passes of a few bytes, each costing a full decode. Real ones use about ten. */
    static final int MAX_PASSES = 32;

    /** A decoded picture can take over 100 MB, so only one is held at a time. */
    private static final Semaphore ONE_AT_A_TIME = new Semaphore(1);

    private ImageCleaner() {}

    static byte[] clean(byte[] data) {
        String format = formatOf(data);
        if (format.equals("jpeg") && passes(data) > MAX_PASSES) throw new BadRequestException("The image is too complex");
        try {
            if (!ONE_AT_A_TIME.tryAcquire(10, TimeUnit.SECONDS)) {
                throw new BadRequestException("The server is busy, please try again");
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new BadRequestException("The server is busy, please try again");
        }
        try {
            return write(upright(read(data, format), format.equals("jpeg") ? orientation(data) : 1), format);
        } catch (IOException | RuntimeException ex) {
            if (ex instanceof BadRequestException refused) throw refused;
            throw new BadRequestException("The image is damaged or not supported");
        } finally {
            ONE_AT_A_TIME.release();
        }
    }

    private static String formatOf(byte[] b) {
        if (b.length > 3 && (b[0] & 0xff) == 0xff && (b[1] & 0xff) == 0xd8 && (b[2] & 0xff) == 0xff) return "jpeg";
        if (b.length > 8 && ByteBuffer.wrap(b).getLong() == 0x89504e470d0a1a0aL) return "png";
        throw new BadRequestException("Only JPEG and PNG images are allowed");
    }

    private static BufferedImage read(byte[] data, String format) throws IOException {
        ImageReader reader = ImageIO.getImageReadersByFormatName(format).next();
        try (var in = new MemoryCacheImageInputStream(new ByteArrayInputStream(data))) {
            reader.setInput(in, true, true);
            long width = reader.getWidth(0);
            long height = reader.getHeight(0);
            if (width < 1 || height < 1 || width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS) {
                throw new BadRequestException("The image is too large");
            }
            // The JPEG reader fills in whatever is missing from a cut-off file and only warns about it.
            AtomicBoolean damaged = new AtomicBoolean();
            reader.addIIOReadWarningListener((source, warning) -> damaged.set(true));
            BufferedImage image = reader.read(0);
            if (damaged.get()) throw new IOException("damaged");
            return image;
        } finally {
            reader.dispose();
        }
    }

    /** Draws the picture the right way up, since the note that says how to turn it is about to be dropped. */
    private static BufferedImage upright(BufferedImage src, int orientation) {
        int w = src.getWidth();
        int h = src.getHeight();
        boolean turned = orientation >= 5;
        boolean clear = src.getColorModel().hasAlpha();
        BufferedImage out = new BufferedImage(turned ? h : w, turned ? w : h,
                clear ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB);
        AffineTransform turn = switch (orientation) {
            case 2 -> new AffineTransform(-1, 0, 0, 1, w, 0);
            case 3 -> new AffineTransform(-1, 0, 0, -1, w, h);
            case 4 -> new AffineTransform(1, 0, 0, -1, 0, h);
            case 5 -> new AffineTransform(0, 1, 1, 0, 0, 0);
            case 6 -> new AffineTransform(0, 1, -1, 0, h, 0);
            case 7 -> new AffineTransform(0, -1, -1, 0, h, w);
            case 8 -> new AffineTransform(0, -1, 1, 0, 0, w);
            default -> new AffineTransform();
        };
        Graphics2D g = out.createGraphics();
        try {
            if (!clear) {
                g.setColor(Color.WHITE);
                g.fillRect(0, 0, out.getWidth(), out.getHeight());
            }
            g.drawImage(src, turn, null);
        } finally {
            g.dispose();
        }
        return out;
    }

    private static byte[] write(BufferedImage image, String format) throws IOException {
        ImageWriter writer = ImageIO.getImageWritersByFormatName(format).next();
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (var out = new MemoryCacheImageOutputStream(bytes)) {
            writer.setOutput(out);
            ImageWriteParam param = writer.getDefaultWriteParam();
            if (format.equals("jpeg")) {
                param.setCompressionMode(ImageWriteParam.MODE_EXPLICIT);
                param.setCompressionQuality(0.92f);
            }
            writer.write(null, new IIOImage(image, null, null), param);
        } finally {
            writer.dispose();
        }
        return bytes.toByteArray();
    }

    /** How many passes a JPEG holds. Finds the next marker the way the decoder does, past any stray bytes, so both see the same ones. */
    static int passes(byte[] b) {
        int count = 0;
        int at = 2;
        while (at + 1 < b.length) {
            int marker = b[at + 1] & 0xff;
            if ((b[at] & 0xff) != 0xff || marker == 0x00 || marker == 0xff) {
                at++;
            } else if (marker == 0xd9) {
                return count;
            } else if (marker == 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
                at += 2;
            } else {
                if (marker == 0xda) count++;
                if (at + 3 >= b.length) return count;
                at += 2 + Math.max(((b[at + 2] & 0xff) << 8) | (b[at + 3] & 0xff), 2);
            }
        }
        return count;
    }

    /** The turn recorded by the camera (EXIF tag 0x0112), from 1 to 8; 1 when there is none or it is unreadable. */
    static int orientation(byte[] data) {
        try {
            ByteBuffer b = ByteBuffer.wrap(data);
            int at = 2;
            while ((b.get(at) & 0xff) == 0xff && (b.get(at + 1) & 0xff) != 0xda) {
                int length = b.getShort(at + 2) & 0xffff;
                boolean exif = (b.get(at + 1) & 0xff) == 0xe1 && length >= 16
                        && new String(data, at + 4, 6, StandardCharsets.ISO_8859_1).equals("Exif\0\0");
                if (exif) {
                    ByteBuffer tiff = b.slice(at + 10, length - 8);
                    tiff.order(tiff.get(0) == 'I' ? ByteOrder.LITTLE_ENDIAN : ByteOrder.BIG_ENDIAN);
                    int entry = tiff.getInt(4);
                    int count = tiff.getShort(entry) & 0xffff;
                    for (int n = 0; n < count; n++) {
                        int tag = entry + 2 + 12 * n;
                        if ((tiff.getShort(tag) & 0xffff) == 0x0112) {
                            int value = tiff.getShort(tag + 8);
                            return value >= 1 && value <= 8 ? value : 1;
                        }
                    }
                    return 1;
                }
                at += 2 + Math.max(length, 2);
            }
        } catch (IndexOutOfBoundsException ex) {
            return 1;
        }
        return 1;
    }
}
