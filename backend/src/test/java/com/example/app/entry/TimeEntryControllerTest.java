package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import com.example.app.config.SecurityConfig;
import com.example.app.config.TestIssuer;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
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

@WebMvcTest(TimeEntryController.class)
@Import(SecurityConfig.class)
class TimeEntryControllerTest {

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

  private MockMvcTester.MockMvcRequestBuilder post(String token, String body) {
    var req = mvc.post().uri("/api/entries").contentType(MediaType.APPLICATION_JSON).content(body);
    return token == null ? req : req.header("Authorization", "Bearer " + token);
  }

  private static String body(String date, String hours, String note) {
    return "{\"date\":\"%s\",\"hours\":%s,\"note\":%s}"
        .formatted(date, hours, note == null ? "null" : "\"" + note + "\"");
  }

  private static String today() {
    return LocalDate.now().toString();
  }

  @Test
  @DisplayName("[CGNZ96-C-0027] a save answers within one second")
  void answersQuickly() {
    given(service.save(eq("user-1"), any()))
        .willReturn(new EntryView(1, "u", LocalDate.now(), BigDecimal.ONE, null, Instant.now()));
    long start = System.nanoTime();
    var result = mvc.perform(post(issuer.token("Reader"), body(today(), "1", null)));
    assertThat(System.nanoTime() - start).isLessThan(1_000_000_000L);
    assertThat(result).hasStatus(HttpStatus.CREATED);
  }

  @Test
  void answersTheStoredEntry() {
    given(service.save(eq("user-1"), any()))
        .willReturn(new EntryView(7, "u", LocalDate.of(2026, 12, 1), new BigDecimal("2.5"), "a b", Instant.now()));
    assertThat(post(issuer.token("Admin"), body("2026-12-01", "2.5", "a b")))
        .hasStatus(HttpStatus.CREATED)
        .bodyJson()
        .extractingPath("$.id")
        .isEqualTo(7);
  }

  @Test
  void refusesNoToken() {
    assertThat(post(null, body(today(), "1", null))).hasStatus(HttpStatus.UNAUTHORIZED);
  }

  @Test
  void refusesAnotherRole() {
    assertThat(post(issuer.token("Other"), body(today(), "1", null))).hasStatus(HttpStatus.FORBIDDEN);
  }

  @Test
  void rejectsBadValuesAsProblemDetailsAndStoresNothing() {
    for (String bad :
        new String[] {
          body(today(), "0", null),
          body(today(), "24.5", null),
          body(LocalDate.now().plusDays(1).toString(), "1", null),
          body(today(), "1", "x".repeat(501)),
        }) {
      assertThat(post(issuer.token("Reader"), bad))
          .hasStatus(HttpStatus.BAD_REQUEST)
          .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
    }
    verify(service, never()).save(any(), any());
  }

  @Test
  void acceptsTheBoundaries() {
    given(service.save(eq("user-1"), any()))
        .willReturn(new EntryView(1, "u", LocalDate.now(), BigDecimal.ONE, null, Instant.now()));
    assertThat(post(issuer.token("Reader"), body(today(), "24", "x".repeat(500))))
        .hasStatus(HttpStatus.CREATED);
    assertThat(post(issuer.token("Reader"), body(today(), "0.01", null))).hasStatus(HttpStatus.CREATED);
  }

  private void rejected(String body) {
    assertThat(post(issuer.token("Reader"), body))
        .hasStatus(HttpStatus.BAD_REQUEST)
        .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
    verify(service, never()).save(any(), any());
  }

  private void accepted(String body) {
    given(service.save(eq("user-1"), any()))
        .willReturn(new EntryView(1, "u", LocalDate.now(), BigDecimal.ONE, null, Instant.now()));
    assertThat(post(issuer.token("Reader"), body)).hasStatus(HttpStatus.CREATED);
  }

  @Test
  @DisplayName("[CGNZ96-C-0031] hours 0 and 24.5 are rejected as problem details")
  void rejectsHoursOutOfRange() {
    rejected(body(today(), "0", null));
    rejected(body(today(), "24.5", null));
  }

  @Test
  @DisplayName("[CGNZ96-C-0032] a future date is rejected")
  void rejectsAFutureDate() {
    rejected(body(LocalDate.now().plusDays(1).toString(), "1", null));
  }

  @Test
  @DisplayName("[CGNZ96-C-0033] 24 hours today is accepted")
  void accepts24HoursToday() {
    accepted(body(today(), "24", null));
  }

  @Test
  @DisplayName("[CGNZ96-C-0037] a save with no token answers 401")
  void answers401WithNoToken() {
    assertThat(post(null, body(today(), "1", null))).hasStatus(HttpStatus.UNAUTHORIZED);
    verify(service, never()).save(any(), any());
  }

  @Test
  @DisplayName("[CGNZ96-C-0040] an empty note is accepted")
  void acceptsAnEmptyNote() {
    accepted(body(today(), "1", ""));
  }

  @Test
  @DisplayName("[CGNZ96-C-0041] a 501-character note is rejected")
  void rejects501Characters() {
    rejected(body(today(), "1", "x".repeat(501)));
  }

  @Test
  @DisplayName("[CGNZ96-C-0042] a 500-character note is accepted")
  void accepts500Characters() {
    accepted(body(today(), "1", "x".repeat(500)));
  }

  @Test
  @DisplayName("[CGNZ96-C-0026] DELETE on an entry is refused")
  void refusesDelete() {
    var res = mvc.delete().uri("/api/entries/1").header("Authorization", "Bearer " + issuer.token("Admin"));
    assertThat(res.exchange().getResponse().getStatus()).isIn(404, 405);
  }
}
