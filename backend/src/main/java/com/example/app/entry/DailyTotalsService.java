package com.example.app.entry;

import com.example.app.integration.HolidaysClient;
import com.example.app.integration.HolidaysClient.Holiday;
import com.example.app.integration.HolidaysClient.HolidayResult;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/** The chart's data: totals from the database view and the holidays of the user's country. */
@Service
public class DailyTotalsService {

  public static final int MAX_DAYS = 92;
  public static final int MAX_SIZE = 100;

  private final DailyTotalsRepository totals;
  private final HolidaysClient holidays;
  private final String defaultCountry;

  public DailyTotalsService(
      DailyTotalsRepository totals,
      HolidaysClient holidays,
      @Value("${app.default-country:GB}") String defaultCountry) {
    this.totals = totals;
    this.holidays = holidays;
    this.defaultCountry = defaultCountry.strip().toUpperCase();
  }

  /** `country` is the token's country claim, or null for the configured default. */
  public DailyTotalsResponse get(
      String userId,
      boolean everyone,
      LocalDate from,
      LocalDate to,
      int page,
      int size,
      String country) {
    if (to.isBefore(from)) throw bad("to must not be before from.");
    if (ChronoUnit.DAYS.between(from, to) + 1 > MAX_DAYS) {
      throw bad("The range is at most " + MAX_DAYS + " days.");
    }
    if (page < 0) throw bad("page must be 0 or more.");
    if (size < 1 || size > MAX_SIZE) throw bad("size must be from 1 to " + MAX_SIZE + ".");
    String scope = everyone ? null : userId;
    List<DailyTotal> rows = totals.find(scope, from, to, page * size, size);
    long total = totals.count(scope, from, to);

    String code = country == null || country.isBlank() ? defaultCountry : country.strip().toUpperCase();
    List<Holiday> inRange = new ArrayList<>();
    boolean available = true;
    for (int year = from.getYear(); year <= to.getYear() && available; year++) {
      HolidayResult result = holidays.holidays(year, code);
      if (result.available()) inRange.addAll(result.holidays());
      else available = false;
    }
    List<Holiday> marks =
        available
            ? inRange.stream()
                .filter(h -> !h.date().isBefore(from) && !h.date().isAfter(to))
                .sorted(Comparator.comparing(Holiday::date))
                .toList()
            : List.of();
    return new DailyTotalsResponse(rows, total, page, size, marks, available);
  }

  private static ApiProblemException bad(String message) {
    return new ApiProblemException(HttpStatus.BAD_REQUEST, message);
  }
}
