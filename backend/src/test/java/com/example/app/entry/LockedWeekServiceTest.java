package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class LockedWeekServiceTest {

  private final LockedWeekRepository weeks = mock(LockedWeekRepository.class);
  private final WeekLockProcedure procedure = mock(WeekLockProcedure.class);
  private final LockedWeekService service = new LockedWeekService(weeks, procedure);

  private static final LocalDate MONDAY = LocalDate.of(2026, 12, 14);

  @Test
  void findsTheMondayOfAnyDayOfTheWeek() {
    for (int d = 14; d <= 20; d++) {
      assertThat(LockedWeekService.mondayOf(LocalDate.of(2026, 12, d))).isEqualTo(MONDAY);
    }
    assertThat(LockedWeekService.mondayOf(LocalDate.of(2026, 12, 13))).isEqualTo(MONDAY.minusDays(7));
  }

  @Test
  @DisplayName("[CGNZ96-C-0022] a date in a locked week is refused, Monday to Sunday")
  void refusesADateInALockedWeek() {
    given(weeks.existsById(MONDAY)).willReturn(true);
    for (int d = 14; d <= 20; d++) {
      LocalDate day = LocalDate.of(2026, 12, d);
      assertThatThrownBy(() -> service.assertOpen(day)).isInstanceOf(WeekLockedException.class);
    }
    service.assertOpen(LocalDate.of(2026, 12, 21));
    service.assertOpen(LocalDate.of(2026, 12, 13));
  }

  @Test
  void reportsWhichDatesAreLocked() {
    LockedWeek row = lockedRow();
    given(weeks.findAllById(any())).willReturn(List.of(row));
    Set<LocalDate> locked =
        service.lockedAmong(List.of(LocalDate.of(2026, 12, 16), LocalDate.of(2026, 12, 22)));
    assertThat(locked).containsExactly(LocalDate.of(2026, 12, 16));
  }

  private LockedWeek lockedRow() {
    LockedWeek row = mock(LockedWeek.class);
    given(row.getWeekStart()).willReturn(MONDAY);
    return row;
  }

  @Test
  @DisplayName("[CGNZ96-C-0020] locking calls the stored procedure with the Monday and the Admin")
  void locksThroughTheProcedure() {
    service.lock(MONDAY, "admin-1");
    verify(procedure).call(MONDAY, "admin-1");
  }

  @Test
  void refusesADayThatIsNotAMonday() {
    assertThatThrownBy(() -> service.lock(MONDAY.plusDays(1), "a"))
        .isInstanceOfSatisfying(
            ApiProblemException.class, e -> assertThat(e.status()).isEqualTo(HttpStatus.BAD_REQUEST));
    verify(procedure, never()).call(any(), any());
  }

  @Test
  void refusesAWeekAlreadyLocked() {
    given(weeks.existsById(MONDAY)).willReturn(true);
    assertThatThrownBy(() -> service.lock(MONDAY, "a"))
        .isInstanceOfSatisfying(
            ApiProblemException.class, e -> assertThat(e.status()).isEqualTo(HttpStatus.CONFLICT));
    verify(procedure, never()).call(any(), any());
  }
}
