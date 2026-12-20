package com.example.app.entry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;

/**
 * The append-only record of who changed what and when. Rows are written only by the triggers in
 * db/objects.sql on time_entry and locked_week; the application never writes or reads them.
 */
@Entity
@Table(name = "audit_log")
public class AuditLog {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, length = 64)
  private String entity;

  @Column(name = "entity_id", nullable = false, length = 64)
  private String entityId;

  @Column(nullable = false, length = 16)
  private String action;

  @Column(name = "user_id", nullable = false, length = 256)
  private String userId;

  @Column(name = "old_values", length = 2000)
  private String oldValues;

  @Column(name = "new_values", length = 2000)
  private String newValues;

  @Column(name = "changed_at", nullable = false)
  private Instant changedAt;

  protected AuditLog() {}
}
