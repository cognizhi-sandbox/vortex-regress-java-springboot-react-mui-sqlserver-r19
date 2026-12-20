package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.example.app.TestDatabase;
import com.example.app.config.ThrowawayDatabase;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

/** The views, the stored procedure and the triggers of the review capability, on a real database. */
@SpringBootTest
@ActiveProfiles("throwaway")
@Import(TestDatabase.class)
class ReviewDatabaseTest {

  @Autowired private JdbcTemplate jdbc;
  @Autowired private ThrowawayDatabase.Schema schema;
  @Autowired private LockedWeekService locks;
  @Autowired private LockedWeekRepository weeks;
  @Autowired private TimeEntryService entries;
  @Autowired private TimeEntryRepository entryRepo;
  @Autowired private DailyTotalsRepository totals;
  @Autowired private EntryQueryService query;

  private String t(String table) {
    return schema.name() + "." + table;
  }

  private void insert(String user, LocalDate date, String hours, String note) {
    jdbc.update(
        "INSERT INTO " + t("time_entry") + " (user_id, entry_date, hours, note, created_at)"
            + " VALUES (?, ?, ?, ?, SYSUTCDATETIME())",
        user, date, new BigDecimal(hours), note);
  }

  @Test
  @DisplayName("[CGNZ96-C-0006] locking a week stores its Monday, the Admin and the time")
  void lockStoresTheRow() {
    locks.lock(LocalDate.of(2025, 12, 15), "admin-c6");
    var row = weeks.findById(LocalDate.of(2025, 12, 15)).orElseThrow();
    assertThat(row.getLockedBy()).isEqualTo("admin-c6");
    assertThat(row.getLockedAt()).isNotNull();
  }

  @Test
  @DisplayName("[CGNZ96-C-0007] a locked week is still stored later and cannot be locked again")
  void lockedWeekIsKept() {
    locks.lock(LocalDate.of(2025, 11, 3), "admin-c7");
    assertThat(weeks.findAll()).extracting(LockedWeek::getWeekStart).contains(LocalDate.of(2025, 11, 3));
    assertThatThrownBy(() -> locks.lock(LocalDate.of(2025, 11, 3), "other"))
        .isInstanceOf(ApiProblemException.class);
    assertThat(weeks.findById(LocalDate.of(2025, 11, 3)).orElseThrow().getLockedBy()).isEqualTo("admin-c7");
  }

  @Test
  @DisplayName("[CGNZ96-C-0020] the stored procedure refuses a day that is not a Monday or a repeat")
  void procedureChecksItself() {
    assertThatThrownBy(() -> jdbc.update("EXEC " + t("lock_week") + " ?, ?", LocalDate.of(2025, 10, 7), "a"))
        .hasMessageContaining("Monday");
    jdbc.update("EXEC " + t("lock_week") + " ?, ?", LocalDate.of(2025, 10, 6), "a");
    assertThatThrownBy(() -> jdbc.update("EXEC " + t("lock_week") + " ?, ?", LocalDate.of(2025, 10, 6), "b"))
        .hasMessageContaining("already locked");
  }

  @Test
  @DisplayName("[CGNZ96-C-0010] the daily total is the view's row: 3 and 4 hours make 7")
  void viewSumsTheDay() {
    LocalDate day = LocalDate.of(2024, 3, 12);
    insert("v-user", day, "3", "a");
    insert("v-user", day, "4", "b");
    insert("v-other", day, "1", "c");
    List<DailyTotal> mine = totals.find("v-user", day, day, 0, 50);
    BigDecimal viewed =
        jdbc.queryForObject(
            "SELECT total_hours FROM " + t("daily_totals") + " WHERE user_id = ? AND entry_date = ?",
            BigDecimal.class, "v-user", day);
    assertThat(viewed).isEqualByComparingTo("7");
    assertThat(mine).singleElement().satisfies(d -> assertThat(d.totalHours()).isEqualByComparingTo("7"));
    assertThat(totals.count("v-user", day, day)).isEqualTo(1);
    List<DailyTotal> all = totals.find(null, day, day, 0, 50);
    assertThat(all).singleElement().satisfies(d -> assertThat(d.totalHours()).isEqualByComparingTo("8"));
  }

  @Test
  @DisplayName("[CGNZ96-C-0009] the list sorts by hours, ascending then descending, over the database")
  void listSortsByHours() {
    LocalDate day = LocalDate.of(2024, 4, 2);
    for (String h : new String[] {"5", "2", "8"}) insert("s-user", day, h, "n" + h);
    var asc = query.list("s-user", false, 0, 20, "hours,asc").content();
    assertThat(asc).extracting(r -> r.hours().intValue()).containsExactly(2, 5, 8);
    var desc = query.list("s-user", false, 0, 20, "hours,desc").content();
    assertThat(desc).extracting(r -> r.hours().intValue()).containsExactly(8, 5, 2);
  }

  @Test
  @DisplayName("[CGNZ96-C-0008] the list holds only the user's entries, newest date first")
  void listIsOwnNewestFirst() {
    insert("l-user", LocalDate.of(2024, 5, 1), "1", "old");
    insert("l-user", LocalDate.of(2024, 5, 3), "1", "new");
    insert("l-user", LocalDate.of(2024, 5, 2), "1", "mid");
    insert("l-other", LocalDate.of(2024, 5, 4), "1", "else");
    var rows = query.list("l-user", false, 0, 20, null);
    assertThat(rows.content()).extracting(EntryRow::note).containsExactly("new", "mid", "old");
    assertThat(rows.totalElements()).isEqualTo(3);
  }

  @Test
  @DisplayName("[CGNZ96-C-0022] a save dated in a locked week is refused by the service and the trigger")
  void newEntryInALockedWeekIsRefused() {
    locks.lock(LocalDate.of(2025, 9, 1), "admin-c22");
    LocalDate sunday = LocalDate.of(2025, 9, 7);
    assertThatThrownBy(() -> entries.save("w-user", new SaveEntryRequest(sunday, BigDecimal.ONE, "x")))
        .isInstanceOf(WeekLockedException.class);
    assertThatThrownBy(() -> insert("w-user", LocalDate.of(2025, 9, 1), "1", "direct"))
        .hasMessageContaining("locked");
    assertThat(
            jdbc.queryForObject(
                "SELECT count(*) FROM " + t("time_entry") + " WHERE user_id = 'w-user'", Integer.class))
        .isZero();
    // The next Monday is open.
    insert("w-user", LocalDate.of(2025, 9, 8), "1", "open");
  }

  @Test
  @DisplayName("[CGNZ96-C-0023] a change to an entry in a locked week is refused and the entry is unchanged")
  void changeInALockedWeekIsRefused() {
    insert("c-user", LocalDate.of(2025, 8, 12), "4", "keep");
    locks.lock(LocalDate.of(2025, 8, 11), "admin-c23");
    assertThatThrownBy(
            () ->
                jdbc.update(
                    "UPDATE " + t("time_entry") + " SET hours = 9 WHERE user_id = 'c-user'"))
        .hasMessageContaining("locked");
    assertThat(
            jdbc.queryForObject(
                "SELECT hours FROM " + t("time_entry") + " WHERE user_id = 'c-user'", BigDecimal.class))
        .isEqualByComparingTo("4");
    assertThat(
            query.list("c-user", false, 0, 20, null).content())
        .singleElement()
        .satisfies(r -> assertThat(r.locked()).isTrue());
  }

  @Test
  @DisplayName("[CGNZ96-C-0025] a saved entry holds user, date, hours, note and created time")
  void savedEntryHoldsItsFields() {
    EntryView v = entries.save("f-user", new SaveEntryRequest(LocalDate.of(2024, 6, 3), new BigDecimal("2.5"), "n"));
    TimeEntry stored = entryRepo.findById(v.id()).orElseThrow();
    assertThat(stored.getUserId()).isEqualTo("f-user");
    assertThat(stored.getEntryDate()).isEqualTo(LocalDate.of(2024, 6, 3));
    assertThat(stored.getHours()).isEqualByComparingTo("2.5");
    assertThat(stored.getNote()).isEqualTo("n");
    assertThat(stored.getCreatedAt()).isNotNull();
  }

  @Test
  @DisplayName("[CGNZ96-C-0034] two 24-hour entries on one date are both stored")
  void twoEntriesOneDate() {
    LocalDate day = LocalDate.of(2024, 6, 4);
    entries.save("d-user", new SaveEntryRequest(day, new BigDecimal("24"), null));
    entries.save("d-user", new SaveEntryRequest(day, new BigDecimal("24"), null));
    assertThat(query.list("d-user", false, 0, 20, null).content()).hasSize(2);
  }

  @Test
  @DisplayName("[CGNZ96-C-0043] a note of '  a   b  ' is stored as 'a b'")
  void noteIsTidied() {
    EntryView v = entries.save("n-user", new SaveEntryRequest(LocalDate.of(2024, 6, 5), BigDecimal.ONE, "  a   b  "));
    assertThat(v.note()).isEqualTo("a b");
  }

  @Test
  @DisplayName("[CGNZ96-C-0026] nothing in the application deletes an entry")
  void noDeleteOnTheRepositoryApi() {
    assertThat(TimeEntryController.class.getDeclaredMethods())
        .noneMatch(m -> m.isAnnotationPresent(org.springframework.web.bind.annotation.DeleteMapping.class));
    assertThat(ReviewController.class.getDeclaredMethods())
        .noneMatch(m -> m.isAnnotationPresent(org.springframework.web.bind.annotation.DeleteMapping.class));
  }

  @Test
  void everyChangeIsAudited() {
    locks.lock(LocalDate.of(2025, 7, 7), "admin-audit");
    insert("a-user", LocalDate.of(2024, 7, 1), "1", "first");
    jdbc.update("UPDATE " + t("time_entry") + " SET hours = 2 WHERE user_id = 'a-user'");
    jdbc.update("DELETE FROM " + t("time_entry") + " WHERE user_id = 'a-user'");
    List<String> actions =
        jdbc.queryForList(
            "SELECT action FROM " + t("audit_log") + " WHERE user_id = 'a-user' ORDER BY id", String.class);
    assertThat(actions).containsExactly("INSERT", "UPDATE", "DELETE");
    assertThat(
            jdbc.queryForObject(
                "SELECT count(*) FROM " + t("audit_log") + " WHERE user_id = 'admin-audit' AND entity = 'locked_week'",
                Integer.class))
        .isEqualTo(1);
  }
}
