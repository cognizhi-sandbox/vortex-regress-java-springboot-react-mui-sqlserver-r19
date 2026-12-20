package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

class EntryQueryServiceTest {

  private final EntryListRepository repo = mock(EntryListRepository.class);
  private final LockedWeekService locks = mock(LockedWeekService.class);
  private final EntryQueryService service = new EntryQueryService(repo, locks);

  private Pageable listed(String user, boolean everyone, int page, int size, String sort) {
    Page<TimeEntry> none = new PageImpl<>(List.of());
    given(repo.findByUserId(anyString(), any(Pageable.class))).willReturn(none);
    given(repo.findAll(any(Pageable.class))).willReturn(none);
    service.list(user, everyone, page, size, sort);
    ArgumentCaptor<Pageable> pageable = ArgumentCaptor.forClass(Pageable.class);
    if (everyone) verify(repo).findAll(pageable.capture());
    else verify(repo).findByUserId(eq(user), pageable.capture());
    return pageable.getValue();
  }

  @Test
  @DisplayName("[CGNZ96-C-0008] the default order is newest date first, with the id as tiebreak")
  void defaultsToNewestFirst() {
    Pageable p = listed("u", false, 0, 20, null);
    assertThat(p.getSort())
        .containsExactly(Sort.Order.desc("entryDate"), Sort.Order.desc("id"));
    assertThat(p.getPageSize()).isEqualTo(20);
  }

  @Test
  void sortsByHoursFromTheAllowlist() {
    assertThat(listed("u", false, 0, 20, "hours,asc").getSort())
        .containsExactly(Sort.Order.asc("hours"), Sort.Order.asc("id"));
  }

  @Test
  void listsEveryoneWhenAsked() {
    assertThat(listed("u", true, 2, 10, "createdAt,desc").getPageNumber()).isEqualTo(2);
  }

  @Test
  void refusesASortOutsideTheAllowlistAndASizeOverTheMaximum() {
    for (String bad : new String[] {"userId,asc", "hours,sideways", "id;drop table x,asc", "hours,asc,x"}) {
      assertThatThrownBy(() -> service.list("u", false, 0, 20, bad)).isInstanceOf(ApiProblemException.class);
    }
    assertThatThrownBy(() -> service.list("u", false, 0, 101, null))
        .isInstanceOfSatisfying(
            ApiProblemException.class, e -> assertThat(e.status()).isEqualTo(HttpStatus.BAD_REQUEST));
    assertThatThrownBy(() -> service.list("u", false, -1, 20, null)).isInstanceOf(ApiProblemException.class);
    assertThatThrownBy(() -> service.list("u", false, 0, 0, null)).isInstanceOf(ApiProblemException.class);
  }

  @Test
  @DisplayName("[CGNZ96-C-0017] a row in a locked week carries locked = true")
  void marksLockedRows() {
    TimeEntry a = entry(1, LocalDate.of(2026, 11, 24));
    TimeEntry b = entry(2, LocalDate.of(2026, 12, 9));
    given(repo.findByUserId(anyString(), any(Pageable.class))).willReturn(new PageImpl<>(List.of(a, b)));
    given(locks.lockedAmong(any())).willReturn(Set.of(LocalDate.of(2026, 11, 24)));
    PageView<EntryRow> view = service.list("u", false, 0, 20, null);
    assertThat(view.content()).extracting(EntryRow::locked).containsExactly(true, false);
    assertThat(view.totalElements()).isEqualTo(2);
  }

  private static TimeEntry entry(long id, LocalDate date) {
    TimeEntry e = new TimeEntry("u", date, BigDecimal.ONE, "n");
    ReflectionTestUtils.setField(e, "id", id);
    return e;
  }
}
