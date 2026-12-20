package com.example.app.integration;

import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * Client of notification.v1 (POST /v1/notifications). Its address is `app.integration.notification
 * .url`, which reads VORTEX_INTERFACE_URL_NOTIFICATION_V1 first. Connect and read time out after 2
 * seconds, and a call is never retried. A failure is logged once and never thrown, so it cannot
 * undo a saved entry.
 */
@Component
public class NotificationClient {

  private static final Logger log = LoggerFactory.getLogger(NotificationClient.class);

  private final String base;
  private final RestClient http;

  public NotificationClient(
      RestClient.Builder builder, @Value("${app.integration.notification.url:}") String base) {
    this.base = base.strip();
    SimpleClientHttpRequestFactory timeouts = new SimpleClientHttpRequestFactory();
    timeouts.setConnectTimeout(2000);
    timeouts.setReadTimeout(2000);
    this.http =
        builder
            .requestFactory(timeouts)
            .baseUrl(this.base.isEmpty() ? "http://notification.invalid" : this.base)
            .build();
  }

  /** Tells the service that the subject saved entry `entryId`; any failure is logged, not thrown. */
  public void send(String subject, String entryId) {
    if (base.isEmpty()) {
      log.warn("Notification not sent: VORTEX_INTERFACE_URL_NOTIFICATION_V1 is not set");
      return;
    }
    try {
      http.post()
          .uri("/v1/notifications")
          .body(Map.of("event", "time_entry_saved", "subject", subject, "entryId", entryId))
          .retrieve()
          .toBodilessEntity();
    } catch (RuntimeException e) {
      log.warn("Notification failed for entry {}: {}", entryId, e.getClass().getSimpleName());
    }
  }
}
