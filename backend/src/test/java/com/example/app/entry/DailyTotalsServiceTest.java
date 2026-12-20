package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import com.example.app.integration.HolidaysClient;
import com.example.app.integration.HolidaysClient.Holiday;
import com.example.app.integration.HolidaysClient.HolidayResult;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class DailyTotalsServiceTest {

  private final DailyTotalsRepository repo = mock(DailyTotalsRepository.class);
  private final HolidaysClient holidays = mock(HolidaysClient.class);
  private final DailyTotalsService service = new DailyTotalsService(repo, holidays, "DE");
  private static final LocalDate FROM = LocalDate.of(2026, 10, 1);
  private static final LocalDate TO = LocalDate.of(2026, 10, 31);

  private DailyTotalsResponse get(String country, boolean everyone) {
    return service.get("u", everyone, FROM, TO, 0, 50, country);
  }

  @Test
  @DisplayName("[CGNZ96-C-0010] the totals are the view's rows, not summed by the service")
  void passesTheViewRowsThrough() {
    DailyTotal seven = new DailyTotal(LocalDate.of(2026, 10, 5), "u", new BigDecimal("7.00"));
    given(repo.find(eq("u"), eq(FROM), eq(TO), anyInt(), anyInt())).willReturn(List.of(seven));
    given(repo.count("u", FROM, TO)).willReturn(1L);
    given(holidays.holidays(anyInt(), any())).willReturn(new HolidayResult(true, List.of()));
    DailyTotalsResponse r = get("NZ", false);
    assertThat(r.content()).hasSize(1);
    assertThat(r.content().get(0).totalHours()).isEqualByComparingTo("7");
    assertThat(r.totalElements()).isEqualTo(1);
  }

  @Test
  @DisplayName("[CGNZ96-C-0013] a holiday inside the range is returned, one outside is dropped")
  void marksHolidaysInsideTheRange() {
    given(holidays.holidays(2026, "NZ"))
        .willReturn(
            new HolidayResult(
                true,
                List.of(
                    new Holiday(LocalDate.of(2026, 10, 26), "Labour Day"),
                    new Holiday(LocalDate.of(2026, 12, 25), "Christmas"))));
    DailyTotalsResponse r = get("NZ", false);
    assertThat(r.holidaysAvailable()).isTrue();
    assertThat(r.holidays()).containsExactly(new Holiday(LocalDate.of(2026, 10, 26), "Labour Day"));
  }

  @Test
  @DisplayName("[CGNZ96-C-0014] the country claim is the country asked of Holidays")
  void usesTheClaim() {
    given(holidays.holidays(anyInt(), any())).willReturn(new HolidayResult(true, List.of()));
    get("NZ", false);
    verify(holidays).holidays(2026, "NZ");
  }

  @Test
  @DisplayName("[CGNZ96-C-0015] with no claim the configured default country is asked")
  void usesTheDefaultWithNoClaim() {
    given(holidays.holidays(anyInt(), any())).willReturn(new HolidayResult(true, List.of()));
    get(null, false);
    get(" ", false);
    verify(holidays, org.mockito.Mockito.times(2)).holidays(2026, "DE");
  }

  @Test
  @DisplayName("[CGNZ96-C-0016] a failed Holidays call leaves the totals and marks nothing")
  void survivesHolidaysFailing() {
    DailyTotal six = new DailyTotal(LocalDate.of(2026, 10, 26), "u", new BigDecimal("6"));
    given(repo.find(any(), any(), any(), anyInt(), anyInt())).willReturn(List.of(six));
    given(holidays.holidays(anyInt(), any())).willReturn(new HolidayResult(false, List.of()));
    DailyTotalsResponse r = get("NZ", false);
    assertThat(r.holidaysAvailable()).isFalse();
    assertThat(r.holidays()).isEmpty();
    assertThat(r.content()).hasSize(1);
  }

  @Test
  void asksForEachYearTheRangeTouches() {
    given(holidays.holidays(anyInt(), any())).willReturn(new HolidayResult(true, List.of()));
    service.get("u", false, LocalDate.of(2026, 12, 10), LocalDate.of(2027, 1, 10), 0, 50, "NZ");
    verify(holidays).holidays(2026, "NZ");
    verify(holidays).holidays(2027, "NZ");
  }

  @Test
  @DisplayName("[CGNZ96-C-0011] everyone reads the all-users view (no user filter)")
  void everyoneHasNoUserFilter() {
    given(holidays.holidays(anyInt(), any())).willReturn(new HolidayResult(true, List.of()));
    get("NZ", true);
    verify(repo).find(eq(null), eq(FROM), eq(TO), eq(0), eq(50));
  }

  @Test
  void refusesASpanOver92DaysAnOrderedBackwardRangeAndALargePage() {
    assertThatThrownBy(() -> service.get("u", false, FROM, FROM.plusDays(92), 0, 50, null))
        .isInstanceOf(ApiProblemException.class);
    assertThatThrownBy(() -> service.get("u", false, TO, FROM, 0, 50, null))
        .isInstanceOf(ApiProblemException.class);
    assertThatThrownBy(() -> service.get("u", false, FROM, TO, 0, 101, null))
        .isInstanceOf(ApiProblemException.class);
    given(holidays.holidays(anyInt(), any())).willReturn(new HolidayResult(true, List.of()));
    service.get("u", false, FROM, FROM.plusDays(91), 0, 50, null);
  }
}
