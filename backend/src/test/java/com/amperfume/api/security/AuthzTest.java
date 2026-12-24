package com.amperfume.api.security;

import com.amperfume.api.dto.response.FileUploadResponse;
import com.amperfume.api.entity.*;
import com.amperfume.api.enums.*;
import com.amperfume.api.repository.*;
import com.amperfume.api.service.FileStorageService;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.anonymous;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Who may do what: a guest, two customers and an admin against every endpoint. Invented data only. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:authz;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "app.jwt.secret=invented-value-for-authz-tests-only-0123456789",
        "app.public-api-docs=false",
        "app.cors.allowed-origins=https://shop.example.test",
        "app.cors.allowed-origin-patterns=https://*.vercel.app"
})
@AutoConfigureMockMvc
@Transactional
class AuthzTest {

    private enum Access { PUBLIC, CUSTOMER, ADMIN }

    /** Every endpoint and who may call it. A new endpoint fails the test until it is added here. */
    private static final Map<String, Access> ACCESS = new TreeMap<>();
    static {
        for (String e : List.of("GET /api/health", "GET /api/products", "GET /api/products/{slug}",
                "GET /api/categories", "POST /api/orders", "POST /api/orders/{id}/proof")) ACCESS.put(e, Access.PUBLIC);
        for (String e : List.of("GET /api/users/me", "PUT /api/users/me", "PUT /api/users/me/password",
                "GET /api/users/me/addresses", "POST /api/users/me/addresses", "PUT /api/users/me/addresses/{id}",
                "PUT /api/users/me/addresses/{id}/default", "DELETE /api/users/me/addresses/{id}",
                "GET /api/cart", "DELETE /api/cart", "POST /api/cart/items", "PUT /api/cart/items/{productId}",
                "DELETE /api/cart/items/{productId}", "GET /api/wishlist", "GET /api/wishlist/ids",
                "POST /api/wishlist/{productId}", "DELETE /api/wishlist/{productId}", "GET /api/notifications",
                "GET /api/notifications/unread-count", "PUT /api/notifications/{id}/read",
                "PUT /api/notifications/read-all", "GET /api/orders/my", "GET /api/orders/my/{id}",
                "PUT /api/orders/my/{id}/cancel")) ACCESS.put(e, Access.CUSTOMER);
        for (String e : List.of("GET /api/admin/dashboard", "GET /api/admin/orders", "GET /api/admin/orders/{id}",
                "PUT /api/admin/orders/{id}/confirm", "PUT /api/admin/orders/{id}/reject",
                "PUT /api/admin/orders/{id}/status", "GET /api/admin/customers",
                "PUT /api/admin/customers/{id}/toggle-active", "GET /api/admin/settings", "PUT /api/admin/settings",
                "POST /api/products", "PUT /api/products/{id}", "DELETE /api/products/{id}",
                "POST /api/products/{id}/images", "POST /api/categories", "PUT /api/categories/{id}",
                "DELETE /api/categories/{id}", "POST /api/files/upload")) ACCESS.put(e, Access.ADMIN);
    }

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired @Qualifier("requestMappingHandlerMapping") RequestMappingHandlerMapping mappings;
    @Autowired UserRepository users;
    @Autowired AddressRepository addresses;
    @Autowired ProductRepository products;
    @Autowired CategoryRepository categories;
    @Autowired CartItemRepository carts;
    @Autowired WishlistItemRepository wishlists;
    @Autowired NotificationRepository notifications;
    @Autowired OrderRepository orders;
    @Autowired OrderAccessTokenService orderTokens;
    @MockitoBean FileStorageService storage;

    private User amal, badr, boss;
    private Product product;
    private Address amalAddress;
    private Order amalOrder;
    private Notification amalNotice;

    @BeforeEach
    void data() {
        amal = saveUser("amal", Role.USER);
        badr = saveUser("badr", Role.USER);
        boss = saveUser("boss", Role.ADMIN);
        Category c = categories.save(Category.builder().slug("authz-cat").nameFr("T").nameAr("T").nameEn("T").position(99).build());
        product = products.save(Product.builder().slug("authz-product").sku("AUTHZ-1").category(c)
                .nameFr("T").nameAr("T").nameEn("T").price(new BigDecimal("100.00")).stock(20).active(true).build());
        amalAddress = addresses.save(Address.builder().user(amal).fullName("Amal Test").phone("00000001")
                .city("Testville").neighborhood("Q1").isDefault(true).build());
        amalOrder = orders.save(Order.builder().orderNumber("AUTHZ-0001").user(amal).customerName("Amal Test")
                .customerPhone("00000001").paymentMethod(PaymentMethod.values()[0])
                .subtotal(BigDecimal.TEN).total(BigDecimal.TEN).build());
        amalNotice = notifications.save(Notification.builder().user(amal).type(NotificationType.SYSTEM)
                .title("private").message("private").build());
        carts.save(CartItem.builder().user(amal).product(product).quantity(2).build());
        wishlists.save(WishlistItem.builder().user(amal).product(product).build());
        when(storage.upload(any(), any())).thenReturn(
                new FileUploadResponse("https://files.example.test/p.png", "p", "png", 1, 1, 1L));
    }

    // --- Every endpoint ---

    @Test
    void everyEndpointHasADeclaredAccessLevel() {
        assertThat(endpoints()).containsExactlyInAnyOrderElementsOf(ACCESS.keySet());
    }

    @Test
    void guestsAreRefusedOnEveryNonPublicEndpoint() throws Exception {
        for (var e : ACCESS.entrySet()) {
            if (e.getValue() == Access.PUBLIC) continue;
            assertThat(statusOf(e.getKey(), anonymous())).as(e.getKey()).isEqualTo(401);
        }
    }

    @Test
    void customersAreRefusedOnEveryAdminEndpoint() throws Exception {
        for (var e : ACCESS.entrySet()) {
            if (e.getValue() != Access.ADMIN) continue;
            assertThat(statusOf(e.getKey(), as(badr))).as(e.getKey()).isEqualTo(403);
        }
        verifyNoInteractions(storage);
    }

    @Test
    void allowedCallersPassTheAccessRules() throws Exception {
        for (var e : ACCESS.entrySet()) {
            RequestPostProcessor who = switch (e.getValue()) {
                case PUBLIC -> anonymous();
                case CUSTOMER -> as(badr);
                case ADMIN -> as(boss);
            };
            // Unknown ids and empty bodies end in 2xx, 400, 404 or 415, never in an access refusal
            assertThat(statusOf(e.getKey(), who)).as(e.getKey()).isNotIn(401, 403).isLessThan(500);
        }
    }

    @Test
    void adminControllersAlsoCarryMethodSecurity() {
        mappings.getHandlerMethods().forEach((info, method) -> {
            if (!method.getBeanType().getName().startsWith("com.amperfume")) return;
            for (String key : keys(info)) {
                if (ACCESS.get(key) != Access.ADMIN) continue;
                var onMethod = method.getMethodAnnotation(org.springframework.security.access.prepost.PreAuthorize.class);
                var onType = method.getBeanType().getAnnotation(org.springframework.security.access.prepost.PreAuthorize.class);
                var rule = onMethod != null ? onMethod : onType;
                assertThat(rule).as(key).isNotNull();
                assertThat(rule.value()).as(key).isEqualTo("hasRole('ADMIN')");
            }
        });
    }

    // --- One customer against another ---

    @Test
    void aCustomerCannotTouchAnotherCustomersAddress() throws Exception {
        String url = "/api/users/me/addresses/" + amalAddress.getId();
        mvc.perform(put(url).with(as(badr)).contentType(MediaType.APPLICATION_JSON).content(address("Changed"))).andExpect(status().isNotFound());
        mvc.perform(put(url + "/default").with(as(badr))).andExpect(status().isNotFound());
        mvc.perform(delete(url).with(as(badr))).andExpect(status().isNotFound());
        mvc.perform(get("/api/users/me/addresses").with(as(badr))).andExpect(jsonPath("$.length()").value(0));
        assertThat(addresses.findById(amalAddress.getId()).orElseThrow().getFullName()).isEqualTo("Amal Test");
        mvc.perform(get("/api/users/me/addresses").with(as(amal))).andExpect(jsonPath("$[0].fullName").value("Amal Test"));
    }

    @Test
    void anOrderCannotUseAnotherCustomersAddress() throws Exception {
        String body = """
                {"addressId":%d,"paymentMethod":"%s","items":[{"productId":%d,"quantity":1}]}"""
                .formatted(amalAddress.getId(), PaymentMethod.values()[0], product.getId());
        mvc.perform(post("/api/orders").with(as(badr)).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isNotFound());
        mvc.perform(post("/api/orders").with(anonymous()).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isBadRequest());
    }

    @Test
    void aCustomerCannotReadCancelOrAttachProofToAnotherCustomersOrder() throws Exception {
        long id = amalOrder.getId();
        mvc.perform(get("/api/orders/my/" + id).with(as(badr))).andExpect(status().isNotFound());
        mvc.perform(put("/api/orders/my/" + id + "/cancel").with(as(badr))).andExpect(status().isNotFound());
        mvc.perform(proof(id).with(as(badr))).andExpect(status().isNotFound());
        mvc.perform(proof(id).with(anonymous())).andExpect(status().isNotFound());
        mvc.perform(get("/api/orders/my").with(as(badr))).andExpect(jsonPath("$.totalElements").value(0));
        verifyNoInteractions(storage);
        assertThat(orders.findById(id).orElseThrow().getStatus()).isEqualTo(OrderStatus.PENDING_VERIFICATION);

        mvc.perform(get("/api/orders/my/" + id).with(as(amal))).andExpect(status().isOk());
        mvc.perform(proof(id).with(as(amal))).andExpect(status().isOk());
    }

    @Test
    void cartWishlistAndNotificationsAreSeparate() throws Exception {
        mvc.perform(get("/api/cart").with(as(badr))).andExpect(jsonPath("$.totalItems").value(0));
        mvc.perform(put("/api/cart/items/" + product.getId()).with(as(badr)).contentType(MediaType.APPLICATION_JSON)
                .content("{\"quantity\":1}")).andExpect(status().isNotFound());
        mvc.perform(delete("/api/cart/items/" + product.getId()).with(as(badr))).andExpect(status().isOk());
        mvc.perform(delete("/api/cart").with(as(badr))).andExpect(status().isNoContent());
        mvc.perform(get("/api/cart").with(as(amal))).andExpect(jsonPath("$.items[0].quantity").value(2));

        mvc.perform(get("/api/wishlist").with(as(badr))).andExpect(jsonPath("$.count").value(0));
        mvc.perform(delete("/api/wishlist/" + product.getId()).with(as(badr))).andExpect(status().isOk());
        mvc.perform(get("/api/wishlist/ids").with(as(amal))).andExpect(jsonPath("$.length()").value(1));

        mvc.perform(get("/api/notifications").with(as(badr))).andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(put("/api/notifications/" + amalNotice.getId() + "/read").with(as(badr))).andExpect(status().isNotFound());
        mvc.perform(put("/api/notifications/read-all").with(as(badr))).andExpect(jsonPath("$.updated").value(0));
        mvc.perform(get("/api/notifications/unread-count").with(as(amal))).andExpect(jsonPath("$.count").value(1));
    }

    // --- Roles and flags ---

    @Test
    void aCustomerCannotRaiseTheirRoleOrReactivateThemselves() throws Exception {
        mvc.perform(put("/api/users/me").with(as(badr)).contentType(MediaType.APPLICATION_JSON).content("""
                {"fullName":"Badr New","role":"ADMIN","active":false,"id":%d,"email":"other@example.test"}""".formatted(amal.getId())));
        User after = users.findById(badr.getId()).orElseThrow();
        assertThat(after.getRole()).isEqualTo(Role.USER);
        assertThat(after.isActive()).isTrue();
        assertThat(after.getEmail()).isEqualTo("badr@example.test");
        assertThat(users.findById(amal.getId()).orElseThrow().getFullName()).isEqualTo("amal");

        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content("""
                {"fullName":"New","email":"new@example.test","password":"Invented-Pass-2026!","role":"ADMIN","active":true}"""));
        users.findByEmailIgnoreCase("new@example.test").ifPresent(u -> assertThat(u.getRole()).isEqualTo(Role.USER));
    }

    @Test
    void adminAccountsCannotBeSwitchedOffAsCustomers() throws Exception {
        mvc.perform(put("/api/admin/customers/" + boss.getId() + "/toggle-active").with(as(boss))).andExpect(status().isNotFound());
        assertThat(users.findById(boss.getId()).orElseThrow().isActive()).isTrue();
        mvc.perform(put("/api/admin/customers/" + badr.getId() + "/toggle-active").with(as(boss))).andExpect(jsonPath("$.active").value(false));
    }

    // --- Guest orders ---

    @Test
    void aGuestNeedsTheOrdersOwnTokenToAttachAProof() throws Exception {
        String body = """
                {"guestName":"Guest Test","guestPhone":"00000009","paymentMethod":"%s","newAddress":%s,
                 "items":[{"productId":%d,"quantity":1}]}"""
                .formatted(PaymentMethod.values()[0], address("Guest Test"), product.getId());
        String res = mvc.perform(post("/api/orders").with(anonymous()).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        JsonNode created = json.readTree(res);
        long id = created.get("id").asLong();
        String token = created.get("accessToken").asText();

        mvc.perform(proof(id).with(anonymous())).andExpect(status().isNotFound());
        mvc.perform(proof(id).with(as(badr))).andExpect(status().isNotFound());
        mvc.perform(proof(id).with(anonymous()).header("X-Order-Token", token + "x")).andExpect(status().isNotFound());
        mvc.perform(proof(amalOrder.getId()).with(anonymous()).header("X-Order-Token", token)).andExpect(status().isNotFound());
        verifyNoInteractions(storage);
        mvc.perform(proof(id).with(anonymous()).header("X-Order-Token", token))
                .andExpect(status().isOk()).andExpect(jsonPath("$.accessToken").doesNotExist());
    }

    @Test
    void orderTokensExpire() {
        assertThat(orderTokens.isValid(5L, orderTokens.issue(5L))).isTrue();
        assertThat(orderTokens.isValid(5L, orderTokens.issue(5L, Instant.now().minusSeconds(1)))).isFalse();
        assertThat(orderTokens.isValid(6L, orderTokens.issue(5L))).isFalse();
    }

    // --- What responses reveal ---

    @Test
    void customerResponsesHoldNoInternalFields() throws Exception {
        amalOrder.getHistory().add(OrderStatusHistory.builder().order(amalOrder).status(OrderStatus.CONFIRMED)
                .note("staff only note").changedBy("staff@example.test").build());
        orders.saveAndFlush(amalOrder);
        for (String url : List.of("/api/orders/my", "/api/orders/my/" + amalOrder.getId())) {
            String res = mvc.perform(get(url).with(as(amal))).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
            assertThat(res).doesNotContain("userId", "changedBy", "staff only note", "staff@example.test", "PublicId", "addressSnapshot");
        }
        String me = mvc.perform(get("/api/users/me").with(as(amal))).andReturn().getResponse().getContentAsString();
        assertThat(me).doesNotContainIgnoringCase("password");
        // The admin still sees the staff note
        mvc.perform(get("/api/admin/orders/" + amalOrder.getId()).with(as(boss))).andExpect(jsonPath("$.history[0].note").value("staff only note"));
    }

    @Test
    void hiddenCategoriesAreForTheAdminOnly() throws Exception {
        mvc.perform(get("/api/categories?all=true").with(anonymous())).andExpect(status().isForbidden());
        mvc.perform(get("/api/categories?all=true").with(as(badr))).andExpect(status().isForbidden());
        mvc.perform(get("/api/categories?all=true").with(as(boss))).andExpect(status().isOk());
        mvc.perform(get("/api/categories").with(anonymous())).andExpect(status().isOk());
    }

    @Test
    void anUnpublishedProductCannotBeReachedThroughTheWishlist() throws Exception {
        product.setActive(false);
        products.saveAndFlush(product);
        mvc.perform(post("/api/wishlist/" + product.getId()).with(as(badr))).andExpect(status().isNotFound());
    }

    @Test
    void choosingTheDefaultAddressTwiceKeepsIt() throws Exception {
        for (int i = 0; i < 2; i++) {
            mvc.perform(put("/api/users/me/addresses/" + amalAddress.getId() + "/default").with(as(amal))).andExpect(status().isOk());
        }
        mvc.perform(get("/api/users/me/addresses").with(as(amal))).andExpect(jsonPath("$[0].isDefault").value(true));
    }

    // --- Tooling, CORS and headers ---

    @Test
    void developerToolsAreClosed() throws Exception {
        for (String url : List.of("/v3/api-docs", "/v3/api-docs.yaml", "/v3/api-docs/swagger-config", "/swagger-ui.html", "/swagger-ui/index.html")) {
            assertThat(statusOf("GET " + url, anonymous())).as(url).isEqualTo(401);
            assertThat(statusOf("GET " + url, as(badr))).as(url).isEqualTo(403);
        }
        for (String url : List.of("/h2-console", "/h2-console/", "/h2-console/login.do", "/actuator", "/actuator/env", "/actuator/info", "/api/unknown")) {
            assertThat(statusOf("GET " + url, anonymous())).as(url).isEqualTo(401);
            assertThat(statusOf("GET " + url, as(boss))).as(url).isEqualTo(403);
        }
        String health = mvc.perform(get("/actuator/health")).andReturn().getResponse().getContentAsString();
        assertThat(health).doesNotContain("components", "details");
    }

    @Test
    void onlyTheStoresOwnOriginMayCallTheApi() throws Exception {
        for (String origin : List.of("https://someone-else.vercel.app", "https://shop.example.test.evil.test", "http://shop.example.test", "null")) {
            mvc.perform(options("/api/users/me").header("Origin", origin).header("Access-Control-Request-Method", "GET"))
                    .andExpect(status().isForbidden()).andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
        }
        mvc.perform(options("/api/users/me").header("Origin", "https://shop.example.test")
                        .header("Access-Control-Request-Method", "GET").header("Access-Control-Request-Headers", "Authorization"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://shop.example.test"))
                .andExpect(header().doesNotExist("Access-Control-Allow-Credentials"));
    }

    @Test
    void securityHeadersAreSentOnSuccessAndOnRefusal() throws Exception {
        for (String url : List.of("/api/health", "/api/admin/dashboard")) {
            mvc.perform(get(url).secure(true).with(anonymous()))
                    .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                    .andExpect(header().string("X-Frame-Options", "DENY"))
                    .andExpect(header().string("Referrer-Policy", "no-referrer"))
                    .andExpect(header().string("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'"))
                    .andExpect(header().exists("Permissions-Policy"))
                    .andExpect(header().exists("Strict-Transport-Security"))
                    .andExpect(header().string("Cache-Control", org.hamcrest.Matchers.containsString("no-store")));
        }
    }

    // --- Helpers ---

    private User saveUser(String name, Role role) {
        return users.save(User.builder().fullName(name).email(name + "@example.test").passwordHash("unused").role(role).build());
    }

    private static RequestPostProcessor as(User u) {
        return user(new UserPrincipal(u));
    }

    private static String address(String name) {
        return """
                {"fullName":"%s","phone":"00000009","city":"Testville","neighborhood":"Q9"}""".formatted(name);
    }

    private static AbstractMockHttpServletRequestBuilder<?> proof(long id) {
        return multipart("/api/orders/" + id + "/proof")
                .file(new MockMultipartFile("file", "p.png", "image/png", new byte[]{1}));
    }

    /** Calls the endpoint with an id that does not exist and an empty body. */
    private int statusOf(String key, RequestPostProcessor who) throws Exception {
        String[] parts = key.split(" ", 2);
        String url = parts[1].replaceAll("\\{[^}]+}", "999999999");
        if (url.matches(".*/(proof|images|upload)")) {
            return mvc.perform(multipart(url).file(new MockMultipartFile("file", "p.png", "image/png", new byte[]{1}))
                    .with(who)).andReturn().getResponse().getStatus();
        }
        return mvc.perform(request(HttpMethod.valueOf(parts[0]), url).with(who)
                .contentType(MediaType.APPLICATION_JSON).content("{}")).andReturn().getResponse().getStatus();
    }

    /** All store endpoints except /api/auth, which has its own tests. */
    private Set<String> endpoints() {
        Set<String> out = new TreeSet<>();
        mappings.getHandlerMethods().forEach((info, method) -> {
            if (method.getBeanType().getName().startsWith("com.amperfume")) out.addAll(keys(info));
        });
        out.removeIf(k -> k.contains(" /api/auth/"));
        return out;
    }

    private static List<String> keys(org.springframework.web.servlet.mvc.method.RequestMappingInfo info) {
        List<String> out = new ArrayList<>();
        info.getPatternValues().forEach(p -> info.getMethodsCondition().getMethods().forEach(m -> out.add(m + " " + p)));
        return out;
    }
}
