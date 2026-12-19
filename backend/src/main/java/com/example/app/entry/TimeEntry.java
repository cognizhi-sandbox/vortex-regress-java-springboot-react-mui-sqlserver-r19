package com.example.app.entry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/**
 * One recorded time entry. Changing this class changes the schema: regenerate db/schema.sql. There
 * is no way to delete an entry, and several entries may share a user and a date.
 */
@Entity
@Table(name = "time_entry")
public class TimeEntry {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(name = "user_id", nullable = false, length = 256)
  private String userId;

  @Column(name = "entry_date", nullable = false)
  private LocalDate entryDate;

  @Column(nullable = false, precision = 4, scale = 2)
  private BigDecimal hours;

  @Column(length = 500)
  private String note;

  @Column(name = "created_at", nullable = false)
  private Instant createdAt;

  protected TimeEntry() {}

  public TimeEntry(String userId, LocalDate entryDate, BigDecimal hours, String note) {
    throw new VortexNotImplemented();
  }

  public Long getId() {
    throw new VortexNotImplemented();
  }

  public String getUserId() {
    throw new VortexNotImplemented();
  }

  public LocalDate getEntryDate() {
    throw new VortexNotImplemented();
  }

  public BigDecimal getHours() {
    throw new VortexNotImplemented();
  }

  public String getNote() {
    throw new VortexNotImplemented();
  }

  public Instant getCreatedAt() {
    throw new VortexNotImplemented();
  }
}
