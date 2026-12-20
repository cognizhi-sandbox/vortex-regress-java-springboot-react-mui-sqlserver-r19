package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

import com.example.app.config.SecurityConfig;
import com.example.app.config.TestIssuer;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/** A Admin token from the stand-in provider may record an entry, and no other role's is needed. */
@WebMvcTest({TimeEntryController.class, ReviewController.class})
@Import(SecurityConfig.class)
class AdminSignInTest {

  static final TestIssuer issuer = new TestIssuer();

  @DynamicPropertySource
  static void provider(DynamicPropertyRegistry props) {
    props.add("app.security.issuer-uri", issuer::issuer);
    props.add("app.security.audience", () -> TestIssuer.AUDIENCE);
    props.add("app.security.client-id", () -> "test-client");
  }

  @AfterAll
  static void stop() {
    issuer.close();
  }

  @Autowired private MockMvcTester mvc;
  @MockitoBean private TimeEntryService service;
  @MockitoBean private EntryQueryService entries;
  @MockitoBean private DailyTotalsService totals;
  @MockitoBean private LockedWeekService locks;

  @Test
  void mayRecordAnEntry() {
    given(service.save(any(), any()))
        .willReturn(new EntryView(1, "u", LocalDate.now(), BigDecimal.ONE, null, Instant.now()));
    assertThat(
            mvc.post()
                .uri("/api/entries")
                .contentType(MediaType.APPLICATION_JSON)
                .header("Authorization", "Bearer " + issuer.token("Admin"))
                .content("{\"date\":\"" + LocalDate.now() + "\",\"hours\":1}"))
        .hasStatus(HttpStatus.CREATED);
  }

  @Test
  @DisplayName("[CGNZ96-C-0020] may lock a week")
  void mayLockAWeek() {
    assertThat(
            mvc.post()
                .uri("/api/weeks/2026-12-14/lock")
                .header("Authorization", "Bearer " + issuer.token("Admin")))
        .hasStatus(HttpStatus.CREATED);
    verify(locks).lock(LocalDate.of(2026, 12, 14), "user-1");
  }

  @Test
  @DisplayName("[CGNZ96-C-0011] may list everyone's entries and totals")
  void mayListEveryone() {
    given(entries.list(any(), eq(true), anyInt(), anyInt(), any()))
        .willReturn(new PageView<>(List.of(), 0, 0, 20));
    assertThat(
            mvc.get()
                .uri("/api/entries?scope=everyone")
                .header("Authorization", "Bearer " + issuer.token("Admin")))
        .hasStatusOk();
    given(totals.get(any(), eq(true), any(), any(), anyInt(), anyInt(), any()))
        .willReturn(new DailyTotalsResponse(List.of(), 0, 0, 50, List.of(), true));
    assertThat(
            mvc.get()
                .uri("/api/entries/daily-totals?from=2026-12-01&to=2026-12-31&scope=everyone")
                .header("Authorization", "Bearer " + issuer.token("Admin")))
        .hasStatusOk();
  }
}
