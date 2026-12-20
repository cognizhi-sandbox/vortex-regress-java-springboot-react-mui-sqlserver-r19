package com.example.app.entry;

import org.springframework.http.HttpStatus;

/** Thrown when an entry is dated in a locked week. */
public class WeekLockedException extends ApiProblemException {

  public WeekLockedException() {
    super(HttpStatus.CONFLICT, "stub");
    throw new IllegalStateException("VortexNotImplemented");
  }
}
