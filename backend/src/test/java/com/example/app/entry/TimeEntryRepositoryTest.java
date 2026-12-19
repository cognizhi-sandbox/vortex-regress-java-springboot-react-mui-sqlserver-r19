package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.app.TestDatabase;
import com.example.app.config.ThrowawayDatabase;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("throwaway")
@Import(TestDatabase.class)
class TimeEntryRepositoryTest {

  @Autowired private TimeEntryRepository entries;
  @Autowired private JdbcTemplate jdbc;
  @Autowired private ThrowawayDatabase.Schema schema;
  @Autowired private MockMvcTester mvc;

  @Test
  @DisplayName("[CGNZ96-C-0044] a row inserted directly has its note tidied")
  void tidiesADirectInsert() {
    jdbc.update(
        "INSERT INTO " + schema.name() + ".time_entry (user_id, entry_date, hours, note, created_at)"
            + " VALUES ('u', CAST(GETDATE() AS date), 1, N'  a   b  ', SYSUTCDATETIME())");
    assertThat(
            jdbc.queryForObject(
                "SELECT TOP 1 note FROM " + schema.name() + ".time_entry ORDER BY id DESC",
                String.class))
        .isEqualTo("a b");
  }

  @Test
  void tidiesANoteSavedThroughTheRepository() {
    TimeEntry saved =
        entries.saveAndFlush(
            new TimeEntry("u", LocalDate.now(), new BigDecimal("1.50"), "  a    b "));
    assertThat(jdbc.queryForObject(
            "SELECT note FROM " + schema.name() + ".time_entry WHERE id = ?", String.class, saved.getId()))
        .isEqualTo("a b");
  }

  @Test
  void keepsSeveralEntriesOnOneDate() {
    LocalDate day = LocalDate.of(2026, 1, 5);
    entries.saveAndFlush(new TimeEntry("same", day, new BigDecimal("24"), null));
    entries.saveAndFlush(new TimeEntry("same", day, new BigDecimal("24"), null));
    assertThat(
            jdbc.queryForObject(
                "SELECT count(*) FROM " + schema.name() + ".time_entry WHERE user_id = 'same'",
                Integer.class))
        .isEqualTo(2);
  }

  @Test
  @DisplayName("[CGNZ96-C-0030] health reports UP")
  void healthIsUp() {
    assertThat(mvc.get().uri("/actuator/health")).hasStatusOk().bodyJson().extractingPath("$.status").isEqualTo("UP");
  }
}
