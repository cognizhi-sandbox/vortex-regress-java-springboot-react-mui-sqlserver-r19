package com.example.app.entry;

import com.example.app.integration.HolidaysClient;
import java.time.LocalDate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** The chart's data: totals from the database view and the holidays of the user's country. */
@Service
public class DailyTotalsService {

  public static final int MAX_DAYS = 92;

  public DailyTotalsService(
      DailyTotalsRepository totals,
      HolidaysClient holidays,
      @Value("${app.default-country:GB}") String defaultCountry) {}

  /** `country` is the token's country claim, or null for the configured default. */
  public DailyTotalsResponse get(
      String userId,
      boolean everyone,
      LocalDate from,
      LocalDate to,
      int page,
      int size,
      String country) {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
