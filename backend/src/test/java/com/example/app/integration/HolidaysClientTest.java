package com.example.app.integration;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.getRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;
import static org.assertj.core.api.Assertions.assertThat;

import com.example.app.integration.HolidaysClient.HolidayResult;
import com.github.tomakehurst.wiremock.WireMockServer;
import java.time.LocalDate;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

class HolidaysClientTest {

  private WireMockServer service;
  private HolidaysClient client;

  @BeforeEach
  void start() {
    service = new WireMockServer(options().dynamicPort());
    service.start();
    client = new HolidaysClient(RestClient.builder(), service.baseUrl(), 300, 10);
  }

  @AfterEach
  void stop() {
    service.stop();
  }

  @Test
  @DisplayName("[CGNZ96-C-0013] holidays are read from GET /api/v3/PublicHolidays/{year}/{country}")
  void readsHolidays() {
    service.stubFor(
        get(urlEqualTo("/api/v3/PublicHolidays/2026/NZ"))
            .willReturn(
                aResponse()
                    .withHeader("content-type", "application/json")
                    .withBody(
                        "[{\"date\":\"2026-10-26\",\"localName\":\"Labour Day\",\"name\":\"Labour Day\","
                            + "\"countryCode\":\"NZ\",\"types\":[\"Public\"]}]")));
    HolidayResult r = client.holidays(2026, "NZ");
    assertThat(r.available()).isTrue();
    assertThat(r.holidays()).singleElement().satisfies(h -> {
      assertThat(h.date()).isEqualTo(LocalDate.of(2026, 10, 26));
      assertThat(h.name()).isEqualTo("Labour Day");
    });
  }

  @Test
  void aGenuinelyEmptyListIsAvailable() {
    service.stubFor(get(urlEqualTo("/api/v3/PublicHolidays/2026/XX"))
        .willReturn(aResponse().withHeader("content-type", "application/json").withBody("[]")));
    HolidayResult r = client.holidays(2026, "XX");
    assertThat(r.available()).isTrue();
    assertThat(r.holidays()).isEmpty();
  }

  @Test
  @DisplayName("[CGNZ96-C-0016] a 503 is retried to three attempts and then reported unavailable")
  void retriesA503() {
    service.stubFor(get(urlEqualTo("/api/v3/PublicHolidays/2026/NZ")).willReturn(aResponse().withStatus(503)));
    HolidayResult r = client.holidays(2026, "NZ");
    assertThat(r.available()).isFalse();
    assertThat(r.holidays()).isEmpty();
    service.verify(3, getRequestedFor(urlEqualTo("/api/v3/PublicHolidays/2026/NZ")));
  }

  @Test
  @DisplayName("[CGNZ96-C-0016] a call that hangs times out and is reported unavailable")
  void timesOut() {
    service.stubFor(get(urlEqualTo("/api/v3/PublicHolidays/2026/NZ")).willReturn(aResponse().withFixedDelay(2000)));
    assertThat(client.holidays(2026, "NZ").available()).isFalse();
    service.verify(3, getRequestedFor(urlEqualTo("/api/v3/PublicHolidays/2026/NZ")));
  }

  @Test
  void aClientErrorIsNotRetried() {
    service.stubFor(get(urlEqualTo("/api/v3/PublicHolidays/2026/ZZ")).willReturn(aResponse().withStatus(404)));
    assertThat(client.holidays(2026, "ZZ").available()).isFalse();
    service.verify(1, getRequestedFor(urlEqualTo("/api/v3/PublicHolidays/2026/ZZ")));
  }

  @Test
  void noAddressIsUnavailable() {
    HolidaysClient none = new HolidaysClient(RestClient.builder(), "", 300, 10);
    assertThat(none.holidays(2026, "NZ").available()).isFalse();
  }
}
