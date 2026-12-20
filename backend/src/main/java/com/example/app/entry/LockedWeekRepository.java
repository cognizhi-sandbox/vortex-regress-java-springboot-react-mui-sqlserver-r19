package com.example.app.entry;

import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LockedWeekRepository extends JpaRepository<LockedWeek, LocalDate> {}
