package com.example.app.entry;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class BodyLimitFilterTest {

  private final BodyLimitFilter filter = new BodyLimitFilter(10);

  private MockHttpServletResponse run(byte[] body) throws Exception {
    MockHttpServletRequest req = new MockHttpServletRequest("POST", "/api/entries");
    req.setContent(body);
    MockHttpServletResponse res = new MockHttpServletResponse();
    MockFilterChain chain = new MockFilterChain();
    filter.doFilter(req, res, chain);
    res.setCommitted(false);
    return chain.getRequest() == null ? res : null;
  }

  @Test
  void refusesABodyOverTheLimitWithProblemDetails() throws Exception {
    MockHttpServletResponse res = run(new byte[11]);
    assertThat(res.getStatus()).isEqualTo(413);
    assertThat(res.getContentType()).isEqualTo("application/problem+json");
    assertThat(res.getContentAsString()).contains("\"status\":413");
  }

  @Test
  void passesABodyAtTheLimit() throws Exception {
    assertThat(run(new byte[10])).isNull();
  }

  @Test
  void ignoresOtherPaths() {
    assertThat(filter.shouldNotFilter(new MockHttpServletRequest("GET", "/api/entries"))).isTrue();
  }
}
