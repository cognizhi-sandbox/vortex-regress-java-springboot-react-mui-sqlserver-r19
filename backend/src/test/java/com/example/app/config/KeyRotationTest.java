package com.example.app.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.app.account.MeController;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

/** A provider that comes back with a new key under the same key id is trusted again. */
@WebMvcTest(MeController.class)
@Import(SecurityConfig.class)
class KeyRotationTest {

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

  @Test
  void acceptsATokenSignedByANewKeyWithTheSameId() throws InterruptedException {
    assertThat(mvc.get().uri("/api/me").header("Authorization", "Bearer " + issuer.token("Admin")))
        .hasStatusOk();
    issuer.rotateKey();
    // Another test may have just used the refetch allowance.
    Thread.sleep(SecurityConfig.REFETCH_GAP.plusMillis(100));
    assertThat(mvc.get().uri("/api/me").header("Authorization", "Bearer " + issuer.token("Admin")))
        .hasStatusOk();
  }

  @Test
  void stillRefusesATokenSignedByAnotherKey() {
    assertThat(
            mvc.get()
                .uri("/api/me")
                .header("Authorization", "Bearer " + issuer.tokenSignedByAnotherKey("Admin")))
        .hasStatus(HttpStatus.UNAUTHORIZED);
  }
}
