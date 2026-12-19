package com.example.app.entry;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TimeEntryController {

  public TimeEntryController(TimeEntryService service) {}

  public ResponseEntity<EntryView> save(@Valid SaveEntryRequest request, Authentication auth) {
    throw new VortexNotImplemented();
  }
}
