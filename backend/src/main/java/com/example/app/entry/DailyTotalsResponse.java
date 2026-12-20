package com.example.app.entry;

import com.example.app.integration.HolidaysClient.Holiday;
import java.util.List;

/** GET /api/entries/daily-totals: a page of totals plus the holidays inside the range. */
public record DailyTotalsResponse(
    List<DailyTotal> content,
    long totalElements,
    int page,
    int size,
    List<Holiday> holidays,
    boolean holidaysAvailable) {
  public DailyTotalsResponse {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
