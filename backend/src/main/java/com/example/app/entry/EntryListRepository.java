package com.example.app.entry;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;

/** Reads time entries for the review list; the order and page come from the caller's Pageable. */
public interface EntryListRepository extends Repository<TimeEntry, Long> {

  Page<TimeEntry> findByUserId(String userId, Pageable pageable);

  Page<TimeEntry> findAll(Pageable pageable);
}
