package com.example.app.entry;

import org.springframework.http.HttpStatus;

/** A refusal that answers RFC 9457 problem details with this status and a plain message. */
public class ApiProblemException extends RuntimeException {

  private final HttpStatus status;

  public ApiProblemException(HttpStatus status, String message) {
    super(message);
    this.status = status;
  }

  public HttpStatus status() {
    return status;
  }
}
