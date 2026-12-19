package com.example.app.entry;

import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.stereotype.Service;

@Service
public class TimeEntryService {

  public TimeEntryService(
      TimeEntryRepository entries,
      MeterRegistry meters,
      com.example.app.integration.NotificationClient notifications) {}

  public EntryView save(String userId, SaveEntryRequest request) {
    throw new VortexNotImplemented();
  }
}
