package com.example.app.entry;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TimeEntryRepository extends JpaRepository<TimeEntry, Long> {
  default void stub() {
    throw new VortexNotImplemented();
  }
}
