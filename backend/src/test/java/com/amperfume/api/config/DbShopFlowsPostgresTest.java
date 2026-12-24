package com.amperfume.api.config;

import com.amperfume.api.audit.AuditAction;
import com.amperfume.api.dto.response.FileUploadResponse;
import com.amperfume.api.service.FileStorageService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.Arrays;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

/**
 * Every write of the shop and its admin, committed on a real PostgreSQL as amperfume_app. It fails when 02_grants.sql
 * lacks a right the code needs, which an in-memory database cannot show. Leaves invented rows in the throwaway database.
 */
@EnabledIfEnvironmentVariable(named = "DB_TEST_URL", matches = "jdbc:postgresql:.+")
@SpringBootTest(properties = {
        "spring.datasource.url=${DB_TEST_URL}",
        "spring.datasource.username=amperfume_app",
        "spring.datasource.password=${DB_TEST_PASSWORD}",
        "spring.jpa.hibernate.ddl-auto=validate",
        "app.admin.email=first@shop.test",
        "app.admin.password=seven Blue kettles 42"
})
@ActiveProfiles("dev")
@AutoConfigureMockMvc
class DbShopFlowsPostgresTest {

    private static final String PASSWORD = "nine green ladders 57";
    private static final String ADDRESS = """
            {"fullName":"Invented Person","phone":"00000001","city":"Testville","neighborhood":"Q1","lat":18.1,"lng":-15.9}""";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JdbcTemplate jdbc;
    @MockitoBean FileStorageService storage;

    @Test
    void everyWriteOfTheShopWorksWithTheRestrictedRole() throws Exception {
        when(storage.upload(any(), any())).thenReturn(
                new FileUploadResponse("https://files.example.test/p.png", "p", "png", 1, 1, 1L));
        String id = UUID.randomUUID().toString().substring(0, 8);
        long auditBefore = jdbc.queryForObject("select coalesce(max(id), 0) from audit_log", Long.class);

        String admin = call("POST", "/api/auth/login", null,
                "{\"email\":\"FIRST@shop.test\",\"password\":\"seven Blue kettles 42\"}").get("accessToken").asString();

        // Catalogue
        String category = "{\"slug\":\"flow-" + id + "\",\"nameFr\":\"T\",\"nameAr\":\"T\",\"nameEn\":\"T\",\"position\":9}";
        long cat = call("POST", "/api/categories", admin, category).get("id").asLong();
        call("PUT", "/api/categories/" + cat, admin, category.replace("9}", "8}"));
        long product = call("POST", "/api/products", admin, product(id, cat, 50, 40, true)).get("id").asLong();
        call("PUT", "/api/products/" + product, admin, product(id, cat, 60, 41, false));
        call("PUT", "/api/products/" + product, admin, product(id, cat, 60, 41, true));
        send(multipart("/api/products/{id}/images", product).file(image()), admin);

        // Customer
        String email = "flow-" + id + "@shop.test";
        JsonNode signedUp = call("POST", "/api/auth/register", null,
                "{\"fullName\":\"Invented Person\",\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}");
        long customer = signedUp.get("user").get("id").asLong();
        String token = signedUp.get("accessToken").asString();
        call("PUT", "/api/users/me", token, "{\"fullName\":\"Invented Other\",\"phone\":\"00000002\"}");
        long first = call("POST", "/api/users/me/addresses", token, ADDRESS).get("id").asLong();
        long second = call("POST", "/api/users/me/addresses", token, ADDRESS).get("id").asLong();
        call("PUT", "/api/users/me/addresses/" + second + "/default", token, null);
        call("PUT", "/api/users/me/addresses/" + second, token, ADDRESS);
        call("DELETE", "/api/users/me/addresses/" + first, token, null);
        call("POST", "/api/wishlist/" + product, token, null);
        call("DELETE", "/api/wishlist/" + product, token, null);
        String line = "{\"productId\":" + product + ",\"quantity\":2}";
        call("POST", "/api/cart/items", token, line);
        call("PUT", "/api/cart/items/" + product, token, "{\"quantity\":3}");
        call("DELETE", "/api/cart/items/" + product, token, null);
        call("POST", "/api/cart/items", token, line);

        // Orders: from the cart, cancelled by the customer, rejected and delivered by the shop, and from a guest
        long mine = call("POST", "/api/orders", token,
                "{\"paymentMethod\":\"BANKILY\",\"addressId\":" + second + "}").get("id").asLong();
        send(multipart("/api/orders/{id}/proof", mine).file(image()), token);
        for (String step : new String[]{"CONFIRMED", "PREPARING", "SHIPPED", "DELIVERED"}) {
            if (step.equals("CONFIRMED")) call("PUT", "/api/admin/orders/" + mine + "/confirm", admin, null);
            else call("PUT", "/api/admin/orders/" + mine + "/status", admin, "{\"status\":\"" + step + "\"}");
        }
        String items = "\"items\":[" + line + "],\"newAddress\":" + ADDRESS;
        for (String payment : new String[]{"SEDAD", "MASRVI"}) {
            long next = call("POST", "/api/orders", token, "{\"paymentMethod\":\"" + payment + "\"," + items + "}").get("id").asLong();
            if (payment.equals("SEDAD")) call("PUT", "/api/orders/my/" + next + "/cancel", token, null);
            else call("PUT", "/api/admin/orders/" + next + "/reject", admin, "{\"reason\":\"invented\"}");
        }
        call("POST", "/api/orders", null, "{\"paymentMethod\":\"WHATSAPP\",\"guestName\":\"Invented Guest\"," + items + "}");
        assertThat(jdbc.queryForObject("select stock from products where id = ?", Integer.class, product)).isEqualTo(41 - 2 - 2);

        // Notices, settings, customers, reading
        long notice = call("GET", "/api/notifications", token, null).get("content").get(0).get("id").asLong();
        call("PUT", "/api/notifications/" + notice + "/read", token, null);
        call("PUT", "/api/notifications/read-all", token, null);
        call("PUT", "/api/admin/settings", admin, "{\"settings\":{\"flow.key-" + id.charAt(0) + "\":\"" + id + "\"}}");
        for (String page : new String[]{"dashboard", "orders", "orders?status=DELIVERED", "customers", "settings"}) {
            call("GET", "/api/admin/" + page, admin, null);
        }
        call("GET", "/api/products?category=flow-" + id + "&search=flow&minPrice=1&inStock=true&sort=price_asc", null, null);
        call("PUT", "/api/users/me/password", token,
                "{\"currentPassword\":\"" + PASSWORD + "\",\"newPassword\":\"four red anchors 86\"}");
        call("PUT", "/api/admin/customers/" + customer + "/toggle-active", admin, null);
        call("DELETE", "/api/products/" + product, admin, null);
        call("DELETE", "/api/categories/" + cat, admin, null);

        // Every admin action reached the audit log, with the administrator's id
        assertThat(jdbc.queryForList("select distinct action from audit_log where id > ?", String.class, auditBefore))
                .containsExactlyInAnyOrderElementsOf(Arrays.stream(AuditAction.values()).map(Enum::name).toList());
        assertThat(jdbc.queryForObject("""
                select count(*) from audit_log where id > ? and action <> 'ADMIN_SIGNED_IN'
                and actor_id is distinct from (select id from users where upper(email) = 'FIRST@SHOP.TEST')""",
                Long.class, auditBefore)).isZero();
    }

    private static String product(String id, long category, int price, int stock, boolean active) {
        return """
                {"sku":"FLOW-%s","categoryId":%d,"nameFr":"Flow %s","nameAr":"T","nameEn":"T","price":%d,"stock":%d,"active":%b,
                 "seasons":["A","B"],"topNotes":["C"]}""".formatted(id, category, id, price, stock, active);
    }

    private static MockMultipartFile image() {
        return new MockMultipartFile("file", "p.png", "image/png", new byte[]{1});
    }

    private JsonNode call(String method, String path, String token, String body) throws Exception {
        var req = request(HttpMethod.valueOf(method), path);
        if (body != null) req.contentType(MediaType.APPLICATION_JSON).content(body);
        return send(req, token);
    }

    private JsonNode send(AbstractMockHttpServletRequestBuilder<?> req, String token) throws Exception {
        if (token != null) req.header("Authorization", "Bearer " + token);
        var res = mvc.perform(req).andReturn();
        String text = res.getResponse().getContentAsString();
        assertThat(res.getResponse().getStatus())
                .as(res.getRequest().getMethod() + " " + res.getRequest().getRequestURI() + " " + text).isBetween(200, 299);
        return text.isBlank() ? null : json.readTree(text);
    }
}
