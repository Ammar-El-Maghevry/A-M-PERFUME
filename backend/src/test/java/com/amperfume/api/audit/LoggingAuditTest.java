package com.amperfume.api.audit;

import com.amperfume.api.entity.User;
import com.amperfume.api.enums.OrderStatus;
import com.amperfume.api.enums.Role;
import com.amperfume.api.security.UserPrincipal;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest(properties = {
        "spring.sql.init.mode=never",
        "spring.datasource.url=jdbc:h2:mem:loggingaudit;MODE=PostgreSQL;DATABASE_TO_LOWER=TRUE"
})
@Import(AuditService.class)
@ExtendWith(OutputCaptureExtension.class)
class LoggingAuditTest {

    @Autowired AuditService audit;
    @Autowired AuditRepository repository;
    @Autowired TestEntityManager em;
    @Autowired TransactionTemplate tx;

    @BeforeEach
    void signIn() {
        User admin = User.builder().id(7L).fullName("Invented Admin").email("admin@example.test")
                .passwordHash("invented").role(Role.ADMIN).active(true).build();
        UserPrincipal principal = new UserPrincipal(admin);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));
    }

    @AfterEach
    void signOut() {
        SecurityContextHolder.clearContext();
    }

    private List<AuditEntry> entries() {
        return repository.findAllByOrderByIdDesc(PageRequest.of(0, 50)).getContent();
    }

    @Test
    void recordsWhoChangedAnOrderAndHow() {
        audit.orderStatusChanged(3L, OrderStatus.PENDING_VERIFICATION, OrderStatus.CONFIRMED);

        assertThat(entries()).singleElement().satisfies(e -> {
            assertThat(e.getActorId()).isEqualTo(7L);
            assertThat(e.getTargetId()).isEqualTo(3L);
            assertThat(e.getOldValue()).isEqualTo("PENDING_VERIFICATION");
            assertThat(e.getNewValue()).isEqualTo("CONFIRMED");
        });
    }

    @Test
    void recordsAPriceChangeOnlyWhenTheAmountDiffers() {
        audit.productUpdated(5L, new BigDecimal("100"), new BigDecimal("100.00"), 4, 4, true, true);
        assertThat(entries()).extracting(AuditEntry::getAction).containsExactly(AuditAction.PRODUCT_UPDATED);

        audit.productUpdated(5L, new BigDecimal("100.00"), new BigDecimal("1.00"), 4, 4, true, true);
        assertThat(entries()).filteredOn(e -> e.getAction() == AuditAction.PRODUCT_PRICE_CHANGED)
                .singleElement().satisfies(e -> {
                    assertThat(e.getOldValue()).isEqualTo("100.00");
                    assertThat(e.getNewValue()).isEqualTo("1.00");
                });
    }

    @Test
    void namesTheChangedSettingButNeverItsValue() {
        audit.settingChanged("bankily_number", "20000001", "20000002");
        audit.settingChanged("20000003", "a", "b");
        audit.settingChanged("key\nforged", "a", "b");
        audit.settingChanged("shop_name", "same", "same");

        assertThat(entries()).extracting(AuditEntry::getSettingKey)
                .containsExactly("other", "other", "bankily_number");
        assertThat(entries()).allSatisfy(e -> {
            assertThat(e.getOldValue()).isNull();
            assertThat(e.getNewValue()).isNull();
        });
    }

    @Test
    void entriesCannotBeRemovedOrChanged() {
        audit.categoryUpdated(1L);
        AuditEntry entry = entries().get(0);

        assertThatThrownBy(() -> { em.remove(entry); em.flush(); }).hasMessageContaining("cannot be removed");
        assertThat(Arrays.stream(AuditRepository.class.getMethods()).map(m -> m.getName()))
                .containsExactlyInAnyOrder("save", "findAllByOrderByIdDesc");
        assertThat(Arrays.stream(AuditEntry.class.getMethods()).map(m -> m.getName()))
                .noneMatch(name -> name.startsWith("set"));
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void aChangeAndItsEntryAreSavedTogetherOrNotAtAll() {
        assertThatThrownBy(() -> audit.productHidden(9L)).isInstanceOf(IllegalTransactionStateException.class);

        tx.executeWithoutResult(status -> {
            audit.productHidden(9L);
            status.setRollbackOnly();
        });
        assertThat(entries()).noneMatch(e -> Long.valueOf(9L).equals(e.getTargetId()));
    }

    @Test
    void signInFromAReadOnlyTransactionIsRecordedAndFailuresAreOnlyLogged(CapturedOutput output) {
        TransactionTemplate readOnly = new TransactionTemplate(tx.getTransactionManager());
        readOnly.setReadOnly(true);
        readOnly.setPropagationBehavior(TransactionTemplate.PROPAGATION_REQUIRES_NEW);
        readOnly.executeWithoutResult(status -> {
            audit.adminSignedIn(7L);
            audit.adminSignInFailed(7L);
        });

        assertThat(entries()).filteredOn(e -> e.getAction() == AuditAction.ADMIN_SIGNED_IN).hasSize(1);
        assertThat(output).contains("event=admin_login_failed actor=7").doesNotContain("admin@example.test");
    }

    /** The database quotes the refused row, and Hibernate would log it before GlobalExceptionHandler can shorten it. */
    @Test
    void aRefusedRowNeverReachesTheLog(CapturedOutput output) {
        em.persistAndFlush(customer());
        assertThatThrownBy(() -> em.persistAndFlush(customer())).isInstanceOf(RuntimeException.class);
        assertThat(output.toString()).doesNotContainIgnoringCase("invented.person");
    }

    private static User customer() {
        return User.builder().fullName("Invented Person").email("invented.person@example.test")
                .passwordHash("invented").role(Role.USER).active(true).build();
    }
}
