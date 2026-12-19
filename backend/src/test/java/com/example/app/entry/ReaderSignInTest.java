package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;

import com.example.app.config.SecurityConfig;
import com.example.app.config.TestIssuer;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.AfterAll;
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

/** A Reader token from the stand-in provider may record an entry, and no other role's is needed. */
@WebMvcTest(TimeEntryController.class)
@Import(SecurityConfig.class)
class ReaderSignInTest {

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

  @Test
  void mayRecordAnEntry() {
    given(service.save(any(), any()))
        .willReturn(new EntryView(1, "u", LocalDate.now(), BigDecimal.ONE, null, Instant.now()));
    assertThat(
            mvc.post()
                .uri("/api/entries")
                .contentType(MediaType.APPLICATION_JSON)
                .header("Authorization", "Bearer " + issuer.token("Reader"))
                .content("{\"date\":\"" + LocalDate.now() + "\",\"hours\":1}"))
        .hasStatus(HttpStatus.CREATED);
  }
}
