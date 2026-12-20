package com.example.app.entry;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/** Reads the entries list: one user's, or everyone's, paged and sorted from an allowlist. */
@Service
public class EntryQueryService {

  public static final int DEFAULT_SIZE = 20;
  public static final int MAX_SIZE = 100;

  /** The sort fields a caller may name, mapped to entity properties. Never used as query text. */
  private static final Map<String, String> SORTABLE =
      Map.of("entryDate", "entryDate", "hours", "hours", "createdAt", "createdAt");

  private final EntryListRepository entries;
  private final LockedWeekService locks;

  public EntryQueryService(EntryListRepository entries, LockedWeekService locks) {
    this.entries = entries;
    this.locks = locks;
  }

  /** `sort` is "property,direction" or null (entryDate,desc); `everyone` lists all users. */
  public PageView<EntryRow> list(String userId, boolean everyone, int page, int size, String sort) {
    if (page < 0) throw bad("page must be 0 or more.");
    if (size < 1 || size > MAX_SIZE) throw bad("size must be from 1 to " + MAX_SIZE + ".");
    Pageable pageable = PageRequest.of(page, size, parse(sort));
    Page<TimeEntry> found =
        everyone ? entries.findAll(pageable) : entries.findByUserId(userId, pageable);
    Set<LocalDate> locked =
        locks.lockedAmong(found.getContent().stream().map(TimeEntry::getEntryDate).toList());
    List<EntryRow> rows =
        found.getContent().stream()
            .map(
                e ->
                    new EntryRow(
                        e.getId(),
                        e.getUserId(),
                        e.getEntryDate(),
                        e.getHours(),
                        e.getNote(),
                        e.getCreatedAt(),
                        locked != null && locked.contains(e.getEntryDate())))
            .toList();
    return new PageView<>(rows, found.getTotalElements(), page, size);
  }

  private static Sort parse(String sort) {
    if (sort == null || sort.isBlank()) return order(Sort.Direction.DESC, "entryDate");
    String[] parts = sort.split(",", -1);
    String property = parts.length == 2 ? SORTABLE.get(parts[0].strip()) : null;
    Sort.Direction direction =
        parts.length == 2 ? Sort.Direction.fromOptionalString(parts[1].strip()).orElse(null) : null;
    if (property == null || direction == null) {
      throw bad("sort must be entryDate, hours or createdAt, then asc or desc.");
    }
    return order(direction, property);
  }

  /** The chosen order with the unique id as a final tiebreak, so pages never overlap. */
  private static Sort order(Sort.Direction direction, String property) {
    return Sort.by(new Sort.Order(direction, property), new Sort.Order(direction, "id"));
  }

  private static ApiProblemException bad(String message) {
    return new ApiProblemException(HttpStatus.BAD_REQUEST, message);
  }
}
