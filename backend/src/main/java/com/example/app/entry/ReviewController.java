package com.example.app.entry;

import java.time.LocalDate;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.format.annotation.DateTimeFormat;

/** The review endpoints: the entries list, the chart's totals and the week lock. */
@RestController
public class ReviewController {

  public ReviewController(
      EntryQueryService entries, DailyTotalsService totals, LockedWeekService locks) {}

  @GetMapping("/api/entries")
  @PreAuthorize("hasAnyRole('Admin','Reader')")
  public PageView<EntryRow> list(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(required = false) String sort,
      @RequestParam(required = false) String scope,
      Authentication auth) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  @GetMapping("/api/entries/daily-totals")
  @PreAuthorize("hasAnyRole('Admin','Reader')")
  public DailyTotalsResponse dailyTotals(
      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
      @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "50") int size,
      @RequestParam(required = false) String scope,
      Authentication auth) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  @PostMapping("/api/weeks/{weekStart}/lock")
  @PreAuthorize("hasRole('Admin')")
  public ResponseEntity<Void> lock(
      @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart,
      Authentication auth) {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
