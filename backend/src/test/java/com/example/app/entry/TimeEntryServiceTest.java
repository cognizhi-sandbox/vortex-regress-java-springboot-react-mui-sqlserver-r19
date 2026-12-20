package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.timeout;
import static org.mockito.Mockito.verify;

import com.example.app.integration.NotificationClient;
import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mockito;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(OutputCaptureExtension.class)
class TimeEntryServiceTest {

  private final TimeEntryRepository repo = Mockito.mock(TimeEntryRepository.class);
  private final NotificationClient notifications = Mockito.mock(NotificationClient.class);
  private final SimpleMeterRegistry meters = new SimpleMeterRegistry();
  private final LockedWeekService locks = Mockito.mock(LockedWeekService.class);
  private final TimeEntryService service = new TimeEntryService(repo, meters, notifications, locks);

  private TimeEntryServiceTest() {
    given(repo.save(any()))
        .willAnswer(
            inv -> {
              TimeEntry e = inv.getArgument(0);
              ReflectionTestUtils.setField(e, "id", 42L);
              return e;
            });
  }

  private EntryView saveOne() {
    return service.save(
        "user-1", new SaveEntryRequest(LocalDate.of(2026, 12, 1), new BigDecimal("2.5"), "n"));
  }

  @Test
  @DisplayName("[CGNZ96-C-0028] the saved-entries counter goes from N to N+1")
  void countsEachSave() {
    saveOne();
    assertThat(meters.get("entries.saved").counter().count()).isEqualTo(1.0);
    saveOne();
    assertThat(meters.get("entries.saved").counter().count()).isEqualTo(2.0);
  }

  @Test
  @DisplayName("[CGNZ96-C-0029] exactly one log line records a save")
  void logsOneLine(CapturedOutput output) {
    saveOne();
    assertThat(output.getAll().split("Time entry saved", -1)).hasSize(2);
    assertThat(output.getAll()).doesNotContain("\"n\"");
  }

  @Test
  void answersTheStoredEntryAndNotifiesAfterTheSave() {
    EntryView view = saveOne();
    assertThat(view.id()).isEqualTo(42L);
    assertThat(view.hours()).isEqualByComparingTo("2.5");
    assertThat(view.userId()).isEqualTo("user-1");
    verify(notifications, timeout(2000)).send("user-1", "42");
  }

  @Test
  @DisplayName("[CGNZ96-C-0022] a save dated in a locked week is refused and nothing is stored")
  void refusesALockedWeek() {
    org.mockito.Mockito.doThrow(new WeekLockedException()).when(locks).assertOpen(LocalDate.of(2026, 12, 1));
    org.assertj.core.api.Assertions.assertThatThrownBy(this::saveOne).isInstanceOf(WeekLockedException.class);
    verify(repo, org.mockito.Mockito.never()).save(any());
  }

  @Test
  @DisplayName("[CGNZ96-C-0046] the entry is saved and answered when Notification fails")
  void survivesNotificationFailing() {
    org.mockito.Mockito.doThrow(new IllegalStateException("down")).when(notifications).send(any(), any());
    EntryView view = saveOne();
    assertThat(view.id()).isEqualTo(42L);
    verify(repo).save(any());
  }
}
