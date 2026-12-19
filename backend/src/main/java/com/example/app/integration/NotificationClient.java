package com.example.app.integration;

import com.example.app.entry.VortexNotImplemented;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class NotificationClient {

  public NotificationClient(
      RestClient.Builder builder, @Value("${app.integration.notification.url:}") String base) {}

  public void send(String subject, String entryId) {
    throw new VortexNotImplemented();
  }
}
