package com.example.app.integration;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

/**
 * Client of holidays.v3 (GET /api/v3/PublicHolidays/{year}/{countryCode}). Its address is
 * `app.integration.holidays.url`, which reads VORTEX_INTERFACE_URL_HOLIDAYS_V3 first. The timeout,
 * the retry rule and the error mapping are set here and nowhere else: each attempt times out after
 * `timeout-ms` (5 s), a connection error, a timeout or a 5xx answer is retried up to 3 attempts in
 * all (a GET is safe to repeat), after exponential backoff (base `backoff-ms`, 200 ms) with full
 * random jitter. Any other answer is one error and is not retried. A failure is logged once and
 * returned as unavailable, never thrown, so a chart can still be drawn without marks.
 */
@Component
public class HolidaysClient {

  private static final Logger log = LoggerFactory.getLogger(HolidaysClient.class);
  private static final int ATTEMPTS = 3;
  private static final String OPERATION = "GET /api/v3/PublicHolidays/{year}/{countryCode}";

  /** A public holiday. */
  public record Holiday(LocalDate date, String name) {}

  /** `available` is false when the service failed; a genuine empty list is available. */
  public record HolidayResult(boolean available, List<Holiday> holidays) {}

  private final String base;
  private final long backoffMs;
  private final RestClient http;

  public HolidaysClient(
      RestClient.Builder builder,
      @Value("${app.integration.holidays.url:}") String base,
      @Value("${app.integration.holidays.timeout-ms:5000}") int timeoutMs,
      @Value("${app.integration.holidays.backoff-ms:200}") long backoffMs) {
    this.base = base.strip();
    this.backoffMs = backoffMs;
    SimpleClientHttpRequestFactory timeouts = new SimpleClientHttpRequestFactory();
    timeouts.setConnectTimeout(timeoutMs);
    timeouts.setReadTimeout(timeoutMs);
    this.http =
        builder
            .requestFactory(timeouts)
            .baseUrl(this.base.isEmpty() ? "http://holidays.invalid" : this.base)
            .build();
  }

  public HolidayResult holidays(int year, String countryCode) {
    if (base.isEmpty()) {
      fail("VORTEX_INTERFACE_URL_HOLIDAYS_V3 is not set", null);
      return unavailable();
    }
    for (int attempt = 1; ; attempt++) {
      try {
        List<Map<String, Object>> body =
            http.get()
                .uri("/api/v3/PublicHolidays/{year}/{country}", year, countryCode)
                .retrieve()
                .body(new ParameterizedTypeReference<List<Map<String, Object>>>() {});
        return new HolidayResult(true, parse(body));
      } catch (HttpServerErrorException | ResourceAccessException e) {
        if (attempt >= ATTEMPTS) {
          fail(e.getClass().getSimpleName() + " after " + ATTEMPTS + " attempts", e);
          return unavailable();
        }
        try {
          Thread.sleep(ThreadLocalRandom.current().nextLong(0, (backoffMs << (attempt - 1)) + 1));
        } catch (InterruptedException interrupted) {
          Thread.currentThread().interrupt();
          fail("interrupted", interrupted);
          return unavailable();
        }
      } catch (RuntimeException e) {
        fail(e.getClass().getSimpleName(), e);
        return unavailable();
      }
    }
  }

  private static List<Holiday> parse(List<Map<String, Object>> body) {
    List<Holiday> out = new ArrayList<>();
    if (body == null) return out;
    for (Map<String, Object> item : body) {
      Object date = item.get("date");
      Object name = item.get("name") != null ? item.get("name") : item.get("localName");
      if (date != null && name != null) {
        out.add(new Holiday(LocalDate.parse(date.toString()), name.toString()));
      }
    }
    return out;
  }

  private static HolidayResult unavailable() {
    return new HolidayResult(false, List.of());
  }

  private static void fail(String why, Exception e) {
    log.error(
        "Holidays call failed interface=holidays.v3 operation=\"{}\" requestId={} reason={}",
        OPERATION,
        MDC.get("trace.id"),
        why,
        e);
  }
}
