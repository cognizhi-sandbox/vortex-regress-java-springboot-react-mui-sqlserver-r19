package com.example.app.entry;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.repository.Repository;

public interface LockedWeekRepository extends Repository<LockedWeek, LocalDate> {

  default boolean existsById(LocalDate id) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  default List<LockedWeek> findAllById(Collection<LocalDate> ids) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  default Optional<LockedWeek> findById(LocalDate id) {
    throw new IllegalStateException("VortexNotImplemented");
  }

  default List<LockedWeek> findAll() {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
