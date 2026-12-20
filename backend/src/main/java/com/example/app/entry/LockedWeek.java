package com.example.app.entry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;

/**
 * A locked week: its Monday, the Admin who locked it and when. Rows are written by the stored
 * procedure lock_week and never deleted. Changing this class changes the schema: regenerate
 * db/schema.sql.
 */
@Entity
@Table(name = "locked_week")
public class LockedWeek {

  @Id
  @Column(name = "week_start", nullable = false)
  private LocalDate weekStart;

  @Column(name = "locked_by", nullable = false, length = 256)
  private String lockedBy;

  @Column(name = "locked_at", nullable = false)
  private Instant lockedAt;

  protected LockedWeek() {}

  public LocalDate getWeekStart() {
    return weekStart;
  }

  public String getLockedBy() {
    return lockedBy;
  }

  public Instant getLockedAt() {
    return lockedAt;
  }
}
