package com.example.app.entry;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

/** What POST /api/entries answers: the stored entry. */
public record EntryView(long id, String userId, LocalDate date, BigDecimal hours, String note, Instant createdAt) {}
