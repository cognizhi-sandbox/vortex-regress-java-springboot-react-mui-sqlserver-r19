package com.example.app.entry;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Repository;

/** Reads the database views daily_totals (per user) and daily_totals_all (all users). */
@Repository
public class DailyTotalsRepository {

  @PersistenceContext private EntityManager em;

  /** `userId` null reads the all-users view. Ordered by date, then user id. */
  public List<DailyTotal> find(String userId, LocalDate from, LocalDate to, int offset, int size) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  public long count(String userId, LocalDate from, LocalDate to) {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
