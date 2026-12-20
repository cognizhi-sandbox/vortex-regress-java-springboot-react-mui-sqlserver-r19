package com.example.app.entry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/**
 * One recorded time entry. Changing this class changes the schema: regenerate db/schema.sql. There
 * is no way to delete an entry, and several entries may share a user and a date. The database
 * trigger time_entry_note_tidy tidies the note on every insert and update.
 */
@Entity
@Table(
    name = "time_entry",
    indexes = @Index(name = "ix_time_entry_user_date", columnList = "user_id, entry_date, id"))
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
    this.userId = userId;
    this.entryDate = entryDate;
    this.hours = hours;
    this.note = note;
    this.createdAt = Instant.now();
  }

  public Long getId() {
    return id;
  }

  public String getUserId() {
    return userId;
  }

  public LocalDate getEntryDate() {
    return entryDate;
  }

  public BigDecimal getHours() {
    return hours;
  }

  public String getNote() {
    return note;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }
}
