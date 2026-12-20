package com.example.app.entry;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

/** The body of POST /api/entries. */
public record SaveEntryRequest(
    // The review endpoints name the same field entryDate, so a body may carry either name.
    @JsonAlias("entryDate") @NotNull @PastOrPresent LocalDate date,
    @NotNull @DecimalMin(value = "0", inclusive = false) @DecimalMax("24") BigDecimal hours,
    @Size(max = 500) String note) {}
