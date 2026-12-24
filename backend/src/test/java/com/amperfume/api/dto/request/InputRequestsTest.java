package com.amperfume.api.dto.request;

import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

import java.lang.reflect.RecordComponent;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collection;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Every field of every request class has a bound, and normal values still pass. */
class InputRequestsTest {

    private static final Validator VALIDATOR = Validation.buildDefaultValidatorFactory().getValidator();
    private static final ObjectMapper JSON = tools.jackson.databind.json.JsonMapper.builder().configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false).build();
    private static final String LONG = "a".repeat(6000);

    private static final String ADDRESS = """
            {"label":"Maison","fullName":"Test Client","phone":"+222 20 00 00 00","city":"Nouakchott","neighborhood":"تفرغ زينة",
             "details":"Porte bleue\\nprès du marché","lat":18.0734893999999,"lng":-15.9582,"isDefault":true}""";
    private static final Map<Class<?>, String> GOOD = Map.of(
            AddressRequest.class, ADDRESS,
            CartItemRequest.class, "{\"productId\":1,\"quantity\":2}",
            CartItemQuantityRequest.class, "{\"quantity\":2}",
            CategoryRequest.class, "{\"slug\":\"for-men\",\"nameFr\":\"Homme\",\"nameAr\":\"رجالي\",\"nameEn\":\"Men\",\"position\":1,\"active\":true}",
            CreateOrderRequest.class, "{\"guestName\":\"Test\",\"guestPhone\":\"\",\"guestEmail\":\"t@example.test\",\"addressId\":1,\"newAddress\":" + ADDRESS
                    + ",\"paymentMethod\":\"BANKILY\",\"items\":[{\"productId\":1,\"quantity\":1}],\"proofNote\":\"ok\"}",
            ProductRequest.class, """
            {"slug":"nuit-d-atlas","sku":"AMP-001","categoryId":1,"nameFr":"Nuit d'Atlas","nameAr":"ليل الأطلس","nameEn":"Atlas Night","tagline":"T",
             "description":"D\\nE","family":"Oriental Boisé","price":8500.50,"stock":24,"concentration":"Eau de Parfum","size":"100ml","longevity":"8–10 heures",
             "sillage":"Modéré à fort","seasons":["Automne","Hiver"],"occasions":["Événement spécial"],"topNotes":["Vanille de Madagascar"],"heartNotes":["Iris"],
             "baseNotes":["Cuir"],"hue":"midnight","accent":"#2a2520","limitedEdition":false,"active":true}""",
            RejectOrderRequest.class, "{\"reason\":\"Montant incomplet\"}",
            UpdateOrderStatusRequest.class, "{\"status\":\"SHIPPED\",\"note\":\"Parti\"}",
            UpdateProfileRequest.class, "{\"fullName\":\"Test Client\",\"phone\":\"20000000\"}",
            SettingsUpdateRequest.class, "{\"settings\":{\"shop.phone\":\"20 00 00 00\",\"payment.whatsapp\":\"https://wa.me/message/TEST?a=1&b=%2F\"}}");

    private static boolean valid(Class<?> type, ObjectNode body) throws Exception {
        return VALIDATOR.validate(JSON.treeToValue(body, type)).isEmpty();
    }

    private static ObjectNode good(Class<?> type) throws Exception {
        return (ObjectNode) JSON.readTree(GOOD.get(type));
    }

    @Test
    void ordinaryRequestsPass() throws Exception {
        for (Class<?> type : GOOD.keySet()) {
            assertThat(VALIDATOR.validate(JSON.treeToValue(good(type), type))).as(type.getSimpleName()).isEmpty();
        }
    }

    @Test
    void everyFieldRefusesOversizedOrOutOfRangeValues() throws Exception {
        for (Class<?> type : GOOD.keySet()) {
            for (RecordComponent field : type.getRecordComponents()) {
                String at = type.getSimpleName() + "." + field.getName();
                if (field.getType() == String.class) {
                    assertThat(valid(type, good(type).put(field.getName(), LONG))).as(at + " too long").isFalse();
                    if (!at.equals("ProductRequest.slug")) {
                        assertThat(valid(type, good(type).put(field.getName(), "a\u0000b"))).as(at + " control character").isFalse();
                    }
                } else if (Number.class.isAssignableFrom(field.getType())) {
                    boolean decimal = field.getType() == BigDecimal.class;
                    ObjectNode low = good(type), high = good(type);
                    if (decimal) {
                        low.put(field.getName(), new BigDecimal("-1e9"));
                        high.put(field.getName(), new BigDecimal("1e400"));
                    } else {
                        low.put(field.getName(), -1);
                        high.put(field.getName(), Integer.MAX_VALUE);
                    }
                    assertThat(valid(type, low)).as(at + " below range").isFalse();
                    if (field.getType() != Long.class) assertThat(valid(type, high)).as(at + " above range").isFalse();
                } else if (Collection.class.isAssignableFrom(field.getType())) {
                    ObjectNode many = good(type), empty = good(type);
                    ArrayNode list = many.putArray(field.getName());
                    for (int i = 0; i < 61; i++) list.add(good(type).get(field.getName()).get(0));
                    assertThat(valid(type, many)).as(at + " too many").isFalse();
                    empty.putArray(field.getName()).addNull();
                    assertThat(valid(type, empty)).as(at + " null entry").isFalse();
                }
            }
        }
    }

    @Test
    void nestedOrderPartsAreChecked() throws Exception {
        ObjectNode items = good(CreateOrderRequest.class);
        ((ObjectNode) items.get("items").get(0)).put("quantity", 21);
        assertThat(valid(CreateOrderRequest.class, items)).isFalse();
        ObjectNode address = good(CreateOrderRequest.class);
        ((ObjectNode) address.get("newAddress")).put("city", LONG);
        assertThat(valid(CreateOrderRequest.class, address)).isFalse();
    }

    @Test
    void valuesUsedInPathsStylesAndListsAreRestricted() throws Exception {
        for (var bad : List.of(Map.entry("sku", "../other"), Map.entry("accent", "red;x:y"), Map.entry("hue", "a b;c"))) {
            assertThat(valid(ProductRequest.class, good(ProductRequest.class).put(bad.getKey(), bad.getValue()))).as(bad.getKey()).isFalse();
        }
        ObjectNode comma = good(ProductRequest.class);
        comma.putArray("topNotes").add("Rose,Oud");
        assertThat(valid(ProductRequest.class, comma)).isFalse();
    }

    @Test
    void settingsAcceptOnlySettingNamesAndHttpsLinks() {
        for (String link : List.of("javascript:void(0)", "http://example.test", "//example.test", "https://example.test/\"x", " https://example.test")) {
            assertThat(VALIDATOR.validate(new SettingsUpdateRequest(Map.of("payment.whatsapp", link)))).as(link).isNotEmpty();
        }
        assertThat(VALIDATOR.validate(new SettingsUpdateRequest(Map.of("Bad Name", "x")))).isNotEmpty();
        assertThat(VALIDATOR.validate(new SettingsUpdateRequest(Map.of("shop.name", LONG)))).isNotEmpty();
    }

    @Test
    void everyRequestClassIsCoveredHere() {
        var signIn = List.of("LoginRequest", "RegisterRequest", "RefreshTokenRequest", "ChangePasswordRequest");
        String[] files = new java.io.File("src/main/java/com/amperfume/api/dto/request").list();
        assertThat(files).isNotNull();
        assertThat(Arrays.stream(files).map(f -> f.replace(".java", "")).filter(f -> f.endsWith("Request") && !signIn.contains(f)))
                .containsExactlyInAnyOrderElementsOf(GOOD.keySet().stream().map(Class::getSimpleName).toList());
    }
}
