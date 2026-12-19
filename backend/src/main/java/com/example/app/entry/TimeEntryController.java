package com.example.app.entry;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TimeEntryController {

  private final TimeEntryService service;

  public TimeEntryController(TimeEntryService service) {
    this.service = service;
  }

  /** Records an entry for the signed-in user (the token's subject). */
  @PostMapping("/api/entries")
  @PreAuthorize("hasAnyRole('Admin','Reader')")
  public ResponseEntity<EntryView> save(
      @Valid @RequestBody SaveEntryRequest request, Authentication auth) {
    return ResponseEntity.status(HttpStatus.CREATED).body(service.save(auth.getName(), request));
  }
}
