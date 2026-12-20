package com.example.app.entry;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/** One row of GET /api/entries. */
public record EntryRow(
    long id,
    String userId,
    LocalDate entryDate,
    BigDecimal hours,
    String note,
    Instant createdAt,
    boolean locked) {
  public EntryRow {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
