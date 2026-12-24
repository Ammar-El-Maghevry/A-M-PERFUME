package com.amperfume.api.audit;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PreRemove;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;

import java.time.Instant;

/** One admin change. Holds ids, amounts and states only: never a name, phone, address, link or setting value. */
@Entity
@Immutable
@Table(name = "audit_log", indexes = {
        @Index(name = "idx_audit_at", columnList = "at"),
        @Index(name = "idx_audit_target", columnList = "action, targetId")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AuditEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, updatable = false)
    private Instant at;

    /** The signed-in user, or null when the change did not come from a request. */
    @Column(updatable = false)
    private Long actorId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false, length = 48)
    private AuditAction action;

    @Column(updatable = false)
    private Long targetId;

    /** The setting's key, for SETTING_CHANGED only. */
    @Column(updatable = false, length = 64)
    private String settingKey;

    @Column(updatable = false, length = 32)
    private String oldValue;

    @Column(updatable = false, length = 32)
    private String newValue;

    AuditEntry(Long actorId, AuditAction action, Long targetId, String settingKey, String oldValue, String newValue) {
        this.at = Instant.now();
        this.actorId = actorId;
        this.action = action;
        this.targetId = targetId;
        this.settingKey = settingKey;
        this.oldValue = oldValue;
        this.newValue = newValue;
    }

    @PreRemove
    void refuseRemoval() {
        throw new IllegalStateException("Audit entries cannot be removed");
    }
}
