package com.example.app.entry;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDate;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/** Calls the stored procedure lock_week with bound parameters. */
@Repository
public class WeekLockProcedure {

  @PersistenceContext private EntityManager em;

  @Transactional
  public void call(LocalDate weekStart, String lockedBy) {
    em.createNativeQuery("EXEC {h-schema}lock_week :weekStart, :lockedBy")
        .setParameter("weekStart", weekStart)
        .setParameter("lockedBy", lockedBy)
        .executeUpdate();
  }
}
