package com.amperfume.api.web;

import com.cloudinary.Cloudinary;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import java.io.ByteArrayInputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublisher;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse.BodyHandlers;

import static org.assertj.core.api.Assertions.assertThat;

/** Through the real server, because only it knows a body sent without a length. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT, properties = {
        "spring.datasource.url=jdbc:h2:mem:bodysize;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "app.jwt.secret=invented-value-for-body-tests-only-0123456789"
})
class BodySizeFilterTest {

    @Value("${local.server.port}") int port;
    @MockitoBean Cloudinary cloudinary;

    private int send(String type, BodyPublisher body) throws Exception {
        var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/orders"))
                .header("Content-Type", type).POST(body).build();
        return HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).build().send(request, BodyHandlers.discarding()).statusCode();
    }

    private static BodyPublisher withoutLength(byte[] data) {
        return BodyPublishers.ofInputStream(() -> new ByteArrayInputStream(data));
    }

    @Test
    void refusesLargeBodiesAndThoseWithoutALength() throws Exception {
        assertThat(send("application/json", BodyPublishers.ofByteArray(new byte[70_000]))).isEqualTo(413);
        assertThat(send("application/json", withoutLength("{}".getBytes()))).isEqualTo(411);
        assertThat(send("application/x-www-form-urlencoded", withoutLength("a=b".getBytes()))).isEqualTo(411);
        // An ordinary body still reaches the checks of the order itself.
        assertThat(send("application/json", BodyPublishers.ofString("{}"))).isEqualTo(400);
        // Calling JSON an upload does not get it read either.
        assertThat(send("multipart/form-data; boundary=x", BodyPublishers.ofByteArray(new byte[70_000]))).isIn(400, 415);
    }
}
