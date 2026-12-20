package com.example.app.entry;

import org.slf4j.MDC;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Every MVC error answers RFC 9457 problem details with the request's trace id (the one in the log
 * lines and the X-Trace-Id header), and no stack trace or internal name.
 */
@RestControllerAdvice
public class ProblemDetailsAdvice extends ResponseEntityExceptionHandler {

  @Override
  protected ResponseEntity<Object> handleExceptionInternal(
      Exception ex, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
    ResponseEntity<Object> answer = super.handleExceptionInternal(ex, body, headers, status, request);
    if (answer != null && answer.getBody() instanceof ProblemDetail problem) {
      addTrace(problem);
    }
    return answer;
  }

  @ExceptionHandler(ApiProblemException.class)
  ResponseEntity<ProblemDetail> refusal(ApiProblemException e) {
    return answer(e.status(), e.getMessage());
  }

  @ExceptionHandler(AccessDeniedException.class)
  ResponseEntity<ProblemDetail> denied(AccessDeniedException e) {
    return answer(HttpStatus.FORBIDDEN, "You may not do that.");
  }

  /** The database trigger is the backstop of the locked-week rule: its refusal reads the same. */
  @ExceptionHandler(DataAccessException.class)
  ResponseEntity<ProblemDetail> database(DataAccessException e) {
    for (Throwable t = e; t != null; t = t.getCause()) {
      if (t.getMessage() != null && t.getMessage().contains("That week is locked")) {
        return answer(HttpStatus.CONFLICT, new WeekLockedException().getMessage());
      }
    }
    throw e;
  }

  private static ResponseEntity<ProblemDetail> answer(HttpStatus status, String detail) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
    addTrace(problem);
    return ResponseEntity.status(status).body(problem);
  }

  private static void addTrace(ProblemDetail problem) {
    String trace = MDC.get("trace.id");
    if (trace != null) problem.setProperty("traceId", trace);
  }
}
