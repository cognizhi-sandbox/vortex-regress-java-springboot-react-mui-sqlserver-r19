package com.example.app.integration;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.equalToJson;
import static com.github.tomakehurst.wiremock.client.WireMock.post;
import static com.github.tomakehurst.wiremock.client.WireMock.postRequestedFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static com.github.tomakehurst.wiremock.core.WireMockConfiguration.options;
import static org.assertj.core.api.Assertions.assertThatCode;

import com.github.tomakehurst.wiremock.WireMockServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

class NotificationClientTest {

  private WireMockServer service;
  private NotificationClient client;

  @BeforeEach
  void start() {
    service = new WireMockServer(options().dynamicPort());
    service.start();
    client = new NotificationClient(RestClient.builder(), service.baseUrl());
  }

  @AfterEach
  void stop() {
    service.stop();
  }

  @Test
  @DisplayName("[CGNZ96-C-0045] one POST /v1/notifications request is made on a save")
  void sendsOnePost() {
    service.stubFor(
        post("/v1/notifications")
            .willReturn(aResponse().withStatus(202).withBody("{\"id\":\"n-1\"}")));
    client.send("user-1", "42");
    service.verify(
        1,
        postRequestedFor(urlEqualTo("/v1/notifications"))
            .withRequestBody(
                equalToJson("{\"event\":\"time_entry_saved\",\"subject\":\"user-1\",\"entryId\":\"42\"}")));
  }

  @Test
  void aFailedCallIsSwallowed() {
    service.stubFor(post("/v1/notifications").willReturn(aResponse().withStatus(500)));
    assertThatCode(() -> client.send("user-1", "42")).doesNotThrowAnyException();
  }

  @Test
  void noAddressIsSwallowed() {
    assertThatCode(() -> new NotificationClient(RestClient.builder(), " ").send("u", "1"))
        .doesNotThrowAnyException();
  }
}
