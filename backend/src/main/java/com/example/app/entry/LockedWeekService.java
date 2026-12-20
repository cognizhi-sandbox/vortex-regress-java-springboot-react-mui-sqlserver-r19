package com.example.app.entry;

import java.time.LocalDate;
import java.util.Collection;
import java.util.Set;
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
    throw new IllegalStateException("VortexNotImplemented");
  }

  public void assertOpen(LocalDate date) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  /** The dates among those given that fall in a locked week. */
  public Set<LocalDate> lockedAmong(Collection<LocalDate> dates) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  /** Locks the week starting on the Monday, as the Admin. 400 not a Monday, 409 already locked. */
  public void lock(LocalDate weekStart, String admin) {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
