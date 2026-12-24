package com.amperfume.api.audit;

import com.amperfume.api.enums.OrderStatus;
import com.amperfume.api.security.SecurityUtils;
import com.amperfume.api.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Objects;
import java.util.regex.Pattern;

/**
 * Records who changed what in the admin.
 *
 * Changes join the caller's transaction, so a change and its entry are saved together or not at all, and a call made
 * outside a transaction fails. The parameters are typed so that free text cannot be recorded.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(propagation = Propagation.MANDATORY)
public class AuditService {

    /** A plain setting name. Long digit runs are refused, so a phone number cannot pass as a key. */
    private static final Pattern SETTING_KEY = Pattern.compile("(?!.*\\d{5})[A-Za-z][A-Za-z0-9_.-]{0,63}");

    private final AuditRepository repository;

    public void orderStatusChanged(Long orderId, OrderStatus from, OrderStatus to) {
        recordChange(AuditAction.ORDER_STATUS_CHANGED, orderId, from, to);
    }

    public void productCreated(Long productId, BigDecimal price, Integer stock) {
        record(AuditAction.PRODUCT_CREATED, productId, null, null, null);
        recordPrice(productId, null, price);
        recordChange(AuditAction.PRODUCT_STOCK_CHANGED, productId, null, stock);
    }

    /** Call with the values read before the edit and the values saved. */
    public void productUpdated(Long productId, BigDecimal oldPrice, BigDecimal newPrice,
                               Integer oldStock, Integer newStock, boolean oldActive, boolean newActive) {
        record(AuditAction.PRODUCT_UPDATED, productId, null, null, null);
        recordPrice(productId, oldPrice, newPrice);
        recordChange(AuditAction.PRODUCT_STOCK_CHANGED, productId, oldStock, newStock);
        recordChange(AuditAction.PRODUCT_VISIBILITY_CHANGED, productId, oldActive, newActive);
    }

    public void productHidden(Long productId) {
        record(AuditAction.PRODUCT_VISIBILITY_CHANGED, productId, null, "true", "false");
    }

    public void productImageAdded(Long productId) {
        record(AuditAction.PRODUCT_IMAGE_ADDED, productId, null, null, null);
    }

    public void categoryCreated(Long categoryId) {
        record(AuditAction.CATEGORY_CREATED, categoryId, null, null, null);
    }

    public void categoryUpdated(Long categoryId) {
        record(AuditAction.CATEGORY_UPDATED, categoryId, null, null, null);
    }

    public void categoryHidden(Long categoryId) {
        record(AuditAction.CATEGORY_HIDDEN, categoryId, null, null, null);
    }

    /** Records which setting changed but not its value: settings hold payment and contact numbers. */
    public void settingChanged(String key, String oldValue, String newValue) {
        if (Objects.equals(oldValue, newValue)) return;
        String safeKey = key != null && SETTING_KEY.matcher(key).matches() ? key : "other";
        record(AuditAction.SETTING_CHANGED, null, safeKey, null, null);
    }

    public void customerAccessChanged(Long customerId, boolean active) {
        record(AuditAction.CUSTOMER_ACCESS_CHANGED, customerId, null, String.valueOf(!active), String.valueOf(active));
    }

    /** Uses its own transaction because sign-in runs in a read-only one. */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void adminSignedIn(Long adminId) {
        repository.save(new AuditEntry(adminId, AuditAction.ADMIN_SIGNED_IN, null, null, null, null));
        log.info("security event=admin_login_ok actor={}", adminId);
    }

    /** Written to the server log only, so repeated attempts cannot fill the database. */
    @Transactional(propagation = Propagation.SUPPORTS)
    public void adminSignInFailed(Long adminId) {
        log.warn("security event=admin_login_failed actor={}", adminId);
    }

    /** 100 and 100.00 are the same price. */
    private void recordPrice(Long productId, BigDecimal from, BigDecimal to) {
        if (from != null && to != null && from.compareTo(to) == 0) return;
        recordChange(AuditAction.PRODUCT_PRICE_CHANGED, productId,
                from == null ? null : from.toPlainString(), to == null ? null : to.toPlainString());
    }

    private void recordChange(AuditAction action, Long targetId, Object from, Object to) {
        if (Objects.equals(from, to)) return;
        record(action, targetId, null, from == null ? null : from.toString(), to == null ? null : to.toString());
    }

    private void record(AuditAction action, Long targetId, String settingKey, String from, String to) {
        Long actorId = SecurityUtils.currentUser().map(UserPrincipal::getId).orElse(null);
        repository.save(new AuditEntry(actorId, action, targetId, settingKey, from, to));
    }
}
