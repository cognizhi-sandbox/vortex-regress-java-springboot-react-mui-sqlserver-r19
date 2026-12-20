package com.example.app.entry;

import org.springframework.stereotype.Service;

/** Reads the entries list: one user's, or everyone's, paged and sorted from an allowlist. */
@Service
public class EntryQueryService {

  public static final int DEFAULT_SIZE = 20;
  public static final int MAX_SIZE = 100;

  private final TimeEntryRepository entries;
  private final LockedWeekService locks;

  public EntryQueryService(TimeEntryRepository entries, LockedWeekService locks) {
    this.entries = entries;
    this.locks = locks;
  }

  /** `sort` is "property,direction" or null (entryDate,desc); `everyone` lists all users. */
  public PageView<EntryRow> list(String userId, boolean everyone, int page, int size, String sort) {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
