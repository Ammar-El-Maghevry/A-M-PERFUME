package com.amperfume.api.web;

import com.amperfume.api.entity.Category;
import com.amperfume.api.entity.Product;
import com.amperfume.api.exception.GlobalExceptionHandler;
import com.amperfume.api.repository.CategoryRepository;
import com.amperfume.api.repository.ProductRepository;
import com.amperfume.api.service.SlugUtil;
import com.cloudinary.Cloudinary;
import io.jsonwebtoken.MalformedJwtException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/** Search filters, paging and error answers through the real web layer, on an in-memory database with invented data. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:input;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE",
        "spring.datasource.driver-class-name=org.h2.Driver",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "app.jwt.secret=invented-value-for-input-tests-only-0123456789"
})
@AutoConfigureMockMvc
@Transactional
class InputApiTest {

    @Autowired MockMvc mvc;
    @Autowired ProductRepository products;
    @Autowired CategoryRepository categories;
    @MockitoBean Cloudinary cloudinary;

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @BeforeEach
    void seed() {
        Category c = categories.save(Category.builder().slug("input-test").nameFr("T").nameAr("T").nameEn("T").position(1).active(true).build());
        save(c, "input-plain", "Input Plain");
        save(c, "input-percent", "Input 100% Oud_x");
    }

    private void save(Category c, String slug, String name) {
        products.save(Product.builder().slug(slug).sku(slug.toUpperCase()).category(c).nameFr(name).nameAr(name).nameEn(name)
                .family("Test").price(new BigDecimal("100")).stock(3).active(true).build());
    }

    @Test
    void searchTreatsQuotesAndWildcardsAsText() throws Exception {
        for (String term : new String[]{"input 100% oud_", "%", "_"}) {
            mvc.perform(get("/api/products").param("category", "input-test").param("search", term))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.totalElements").value(1))
                    .andExpect(jsonPath("$.content[0].slug").value("input-percent"));
        }
        for (String term : new String[]{"plain'", "\\"}) {
            mvc.perform(get("/api/products").param("category", "input-test").param("search", term))
                    .andExpect(status().isOk()).andExpect(jsonPath("$.totalElements").value(0));
        }
    }

    @Test
    void filtersOutsideTheirRangeAreRefused() throws Exception {
        String[][] bad = {
                {"search", "a".repeat(101)}, {"search", "a\u0000"}, {"family", "a".repeat(101)}, {"category", "a".repeat(101)},
                {"minPrice", "-1"}, {"maxPrice", "1e999999999"}, {"minPrice", "1e-999999999"}, {"maxPrice", "abc"}, {"page", "abc"},
                {"page", String.valueOf(Integer.MAX_VALUE)},
        };
        for (String[] p : bad) {
            int answer = mvc.perform(get("/api/products").param(p[0], p[1])).andReturn().getResponse().getStatus();
            assertThat(answer).as(p[0] + " " + p[1].substring(0, Math.min(20, p[1].length()))).isEqualTo(400);
        }
    }

    @Test
    void sortTakesOnlyKnownNamesAndSizeIsCapped() throws Exception {
        mvc.perform(get("/api/products").param("sort", "category.id,desc").param("size", "100000").param("page", "-5"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.size").value(60)).andExpect(jsonPath("$.page").value(0));
    }

    @Test
    void largeJsonIsRefusedBeforeItIsRead() throws Exception {
        String big = "{\"guestName\":\"" + "a".repeat(70_000) + "\"}";
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(big)).andExpect(status().isContentTooLarge());
        mvc.perform(post("/api/orders").contentType(MediaType.TEXT_PLAIN).content(big)).andExpect(status().isContentTooLarge());
    }

    @Test
    void requestMistakesAnswerWithTheirOwnStatusAndNoInternals() throws Exception {
        mvc.perform(get("/api/admin/no-such-address").with(user("test").roles("ADMIN")))
                .andExpect(status().isNotFound()).andExpect(content().string(not(containsString("no-such-address"))));
        mvc.perform(post("/api/orders").contentType(MediaType.TEXT_PLAIN).content("x")).andExpect(status().isUnsupportedMediaType());
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content("{\"items\":[{\"productId\":\"x\"}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Malformed JSON request body"));
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content("{\"paymentMethod\":\"BANKILY\",\"items\":[null]}"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").value("Validation failed"));
    }

    @Test
    void serverDetailsStayOutOfTheAnswer() {
        String secret = "table users column password_hash";
        assertThat(handler.handleAll(new IllegalStateException(secret)).getBody().message()).doesNotContain(secret);
        assertThat(handler.handleJwt(new MalformedJwtException(secret)).getBody().message()).doesNotContain(secret);
        assertThat(handler.handleAuth(new InternalAuthenticationServiceException(secret)).getBody().message()).doesNotContain(secret);
        assertThat(handler.handleIntegrity(new DataIntegrityViolationException(secret)).getBody().message()).doesNotContain(secret);
    }

    @Test
    void aDisabledAccountAnswersLikeAWrongPassword() {
        assertThat(handler.handleBadCreds(new DisabledException("User is disabled")).getBody().message())
                .isEqualTo(handler.handleBadCreds(new BadCredentialsException("x")).getBody().message());
    }

    @Test
    void slugsHoldOnlySafeCharactersAndFitTheColumn() {
        assertThat(SlugUtil.slugify("../Nuit <b>d'Été</b>")).isEqualTo("nuit-b-d-ete-b");
        assertThat(SlugUtil.slugify("é".repeat(5000))).hasSizeLessThanOrEqualTo(110);
        assertThat(SlugUtil.slugify("عطر")).isEqualTo("item");
    }
}
