package com.example.app.entry;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.Collection;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/** The rule that an entry dated in a locked week cannot be added or changed, for anyone. */
@Service
public class LockedWeekService {

  private final LockedWeekRepository weeks;
  private final WeekLockProcedure procedure;

  public LockedWeekService(LockedWeekRepository weeks, WeekLockProcedure procedure) {
    this.weeks = weeks;
    this.procedure = procedure;
  }

  /** The Monday of the week that holds the date. */
  public static LocalDate mondayOf(LocalDate date) {
    return date.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
  }

  public void assertOpen(LocalDate date) {
    if (weeks.existsById(mondayOf(date))) throw new WeekLockedException();
  }

  /** The dates among those given that fall in a locked week. */
  public Set<LocalDate> lockedAmong(Collection<LocalDate> dates) {
    Set<LocalDate> mondays = dates.stream().map(LockedWeekService::mondayOf).collect(Collectors.toSet());
    Set<LocalDate> locked =
        weeks.findAllById(mondays).stream().map(LockedWeek::getWeekStart).collect(Collectors.toSet());
    return dates.stream()
        .filter(d -> locked.contains(mondayOf(d)))
        .collect(Collectors.toSet());
  }

  /** Locks the week starting on the Monday, as the Admin. 400 not a Monday, 409 already locked. */
  public void lock(LocalDate weekStart, String admin) {
    if (weekStart.getDayOfWeek() != DayOfWeek.MONDAY) {
      throw new ApiProblemException(HttpStatus.BAD_REQUEST, "A week starts on a Monday.");
    }
    if (weeks.existsById(weekStart)) {
      throw new ApiProblemException(HttpStatus.CONFLICT, "That week is already locked.");
    }
    try {
      procedure.call(weekStart, admin);
    } catch (RuntimeException e) {
      // Two Admins locking at once: the procedure refuses the second.
      for (Throwable t = e; t != null; t = t.getCause()) {
        if (t.getMessage() != null && t.getMessage().contains("already locked")) {
          throw new ApiProblemException(HttpStatus.CONFLICT, "That week is already locked.");
        }
      }
      throw e;
    }
  }
}
