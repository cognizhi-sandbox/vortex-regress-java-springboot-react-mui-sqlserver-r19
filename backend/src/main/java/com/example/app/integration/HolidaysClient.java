package com.example.app.integration;

import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * Client of holidays.v3 (GET /api/v3/PublicHolidays/{year}/{countryCode}). Timeout, retry and
 * error mapping are set here and nowhere else.
 */
@Component
public class HolidaysClient {

  /** A public holiday. */
  public record Holiday(LocalDate date, String name) {}

  /** `available` is false when the service failed; a genuine empty list is available. */
  public record HolidayResult(boolean available, List<Holiday> holidays) {}

  public HolidaysClient(
      RestClient.Builder builder,
      @Value("${app.integration.holidays.url:}") String base,
      @Value("${app.integration.holidays.timeout-ms:5000}") int timeoutMs,
      @Value("${app.integration.holidays.backoff-ms:200}") long backoffMs) {}

  public HolidayResult holidays(int year, String countryCode) {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
