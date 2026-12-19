package com.example.app.entry;

import org.slf4j.MDC;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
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
      String trace = MDC.get("trace.id");
      if (trace != null) problem.setProperty("traceId", trace);
    }
    return answer;
  }
}
