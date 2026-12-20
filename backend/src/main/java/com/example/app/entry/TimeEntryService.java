package com.example.app.entry;

import com.example.app.integration.NotificationClient;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
public class TimeEntryService {

  private static final Logger log = LoggerFactory.getLogger(TimeEntryService.class);

  private final TimeEntryRepository entries;
  private final Counter saved;
  private final NotificationClient notifications;
  private final LockedWeekService locks;
  private final ExecutorService background = Executors.newVirtualThreadPerTaskExecutor();

  public TimeEntryService(
      TimeEntryRepository entries,
      MeterRegistry meters,
      NotificationClient notifications,
      LockedWeekService locks) {
    this.entries = entries;
    this.locks = locks;
    this.notifications = notifications;
    this.saved = Counter.builder("entries.saved").description("Time entries saved").register(meters);
  }

  /**
   * Refuses a date in a locked week, stores the entry (the repository's save commits), counts and logs it, then tells Notification
   * in the background: its latency and failures never reach the caller.
   */
  public EntryView save(String userId, SaveEntryRequest request) {
    locks.assertOpen(request.date());
    TimeEntry stored =
        entries.save(new TimeEntry(userId, request.date(), request.hours(), request.note()));
    saved.increment();
    log.info("Time entry saved id={} user={}", stored.getId(), userId);
    String entryId = String.valueOf(stored.getId());
    background.execute(() -> notifications.send(userId, entryId));
    // The database tidies the note, so the answer reads it back rather than echoing the input.
    String note =
        entries.findById(stored.getId()).map(TimeEntry::getNote).orElse(stored.getNote());
    return new EntryView(
        stored.getId(),
        userId,
        stored.getEntryDate(), stored.getHours(), note, stored.getCreatedAt());
  }
}
