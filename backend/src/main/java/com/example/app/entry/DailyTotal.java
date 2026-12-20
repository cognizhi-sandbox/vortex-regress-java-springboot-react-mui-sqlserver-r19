package com.example.app.entry;

import java.math.BigDecimal;
import java.time.LocalDate;

/** One bar of the chart; userId is null in the totals across all users. */
public record DailyTotal(LocalDate date, String userId, BigDecimal totalHours) {
  public DailyTotal {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
