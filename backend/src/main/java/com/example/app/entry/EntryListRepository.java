package com.example.app.entry;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.repository.Repository;

/** Reads time entries for the review list. */
public interface EntryListRepository extends Repository<TimeEntry, Long> {

  default Page<TimeEntry> findByUserId(String userId, Pageable pageable) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  default Page<TimeEntry> findAll(Pageable pageable) {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
