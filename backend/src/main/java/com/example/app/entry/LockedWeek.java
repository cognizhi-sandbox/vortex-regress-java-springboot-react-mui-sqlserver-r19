package com.example.app.entry;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;

/** A locked week: its Monday, the Admin who locked it and when. */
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
    throw new IllegalStateException("VortexNotImplemented");
  }

  public String getLockedBy() {
    throw new IllegalStateException("VortexNotImplemented");
  }

  public Instant getLockedAt() {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
