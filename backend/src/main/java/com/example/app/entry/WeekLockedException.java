package com.example.app.entry;

import org.springframework.http.HttpStatus;

/** Thrown when an entry is dated in a locked week. */
public class WeekLockedException extends ApiProblemException {

  public WeekLockedException() {
    super(
        HttpStatus.CONFLICT,
        "That week is locked: entries dated in it cannot be added or changed.");
  }
}
