package com.example.app.entry;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.Query;
import java.math.BigDecimal;
import java.sql.Date;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Repository;

/** Reads the database views daily_totals (per user) and daily_totals_all (all users). */
@Repository
public class DailyTotalsRepository {

  private static final String PER_USER =
      "FROM {h-schema}daily_totals WHERE user_id = :userId AND entry_date BETWEEN :from AND :to";
  private static final String ALL_USERS =
      "FROM {h-schema}daily_totals_all WHERE entry_date BETWEEN :from AND :to";

  @PersistenceContext private EntityManager em;

  /** `userId` null reads the all-users view. Ordered by date, then user id. */
  public List<DailyTotal> find(String userId, LocalDate from, LocalDate to, int offset, int size) {
    String sql =
        userId == null
            ? "SELECT entry_date, CAST(NULL AS nvarchar(256)) AS user_id, total_hours " + ALL_USERS
                + " ORDER BY entry_date"
            : "SELECT entry_date, user_id, total_hours " + PER_USER + " ORDER BY entry_date, user_id";
    Query query = bind(em.createNativeQuery(sql + " OFFSET :offset ROWS FETCH NEXT :size ROWS ONLY"), userId, from, to);
    query.setParameter("offset", offset).setParameter("size", size);
    @SuppressWarnings("unchecked")
    List<Object[]> rows = query.getResultList();
    return rows.stream()
        .map(r -> new DailyTotal(toDate(r[0]), (String) r[1], (BigDecimal) r[2]))
        .toList();
  }

  public long count(String userId, LocalDate from, LocalDate to) {
    String sql = "SELECT COUNT(*) " + (userId == null ? ALL_USERS : PER_USER);
    return ((Number) bind(em.createNativeQuery(sql), userId, from, to).getSingleResult()).longValue();
  }

  private static Query bind(Query query, String userId, LocalDate from, LocalDate to) {
    if (userId != null) query.setParameter("userId", userId);
    return query.setParameter("from", from).setParameter("to", to);
  }

  private static LocalDate toDate(Object value) {
    return value instanceof LocalDate d ? d : ((Date) value).toLocalDate();
  }
}
