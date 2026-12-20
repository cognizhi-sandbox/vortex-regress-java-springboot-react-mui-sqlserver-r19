package com.example.app.entry;

import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** The review endpoints: the entries list, the chart's totals and the week lock. */
@RestController
public class ReviewController {

  private final EntryQueryService entries;
  private final DailyTotalsService totals;
  private final LockedWeekService locks;

  public ReviewController(
      EntryQueryService entries, DailyTotalsService totals, LockedWeekService locks) {
    this.entries = entries;
    this.totals = totals;
    this.locks = locks;
  }

  @GetMapping("/api/entries")
  @PreAuthorize("hasAnyRole('Admin','Reader')")
  public PageView<EntryRow> list(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size,
      @RequestParam(required = false) String sort,
      @RequestParam(required = false) String scope,
      Authentication auth) {
    return entries.list(auth.getName(), everyone(scope, auth), page, size, sort);
  }

  @GetMapping("/api/entries/daily-totals")
  @PreAuthorize("hasAnyRole('Admin','Reader')")
  public DailyTotalsResponse dailyTotals(
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
      @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "50") int size,
      @RequestParam(required = false) String scope,
      Authentication auth) {
    // The scope is judged first, so a refused caller learns nothing else about the request.
    boolean everyone = everyone(scope, auth);
    if (from == null || to == null) {
      throw new ApiProblemException(HttpStatus.BAD_REQUEST, "from and to are required.");
    }
    String country = auth.getPrincipal() instanceof Jwt jwt ? jwt.getClaimAsString("country") : null;
    return totals.get(auth.getName(), everyone, from, to, page, size, country);
  }

  @PostMapping("/api/weeks/{weekStart}/lock")
  @PreAuthorize("hasRole('Admin')")
  public ResponseEntity<Void> lock(
      @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart,
      Authentication auth) {
    locks.lock(weekStart, auth.getName());
    return ResponseEntity.status(HttpStatus.CREATED).build();
  }

  /** scope=everyone is for an Admin only; any other value but "own" is refused. */
  private static boolean everyone(String scope, Authentication auth) {
    if (scope == null || scope.isBlank() || "own".equals(scope)) return false;
    if (!"everyone".equals(scope)) {
      throw new ApiProblemException(HttpStatus.BAD_REQUEST, "scope must be own or everyone.");
    }
    boolean admin = auth.getAuthorities().stream().anyMatch(a -> "ROLE_Admin".equals(a.getAuthority()));
    if (!admin) throw new AccessDeniedException("Only an Admin may see everyone's entries.");
    return true;
  }
}
