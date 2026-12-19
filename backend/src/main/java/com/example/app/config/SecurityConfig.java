package com.example.app.config;

import java.time.Duration;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.cache.Cache;
import org.springframework.cache.concurrent.ConcurrentMapCache;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimNames;
import org.springframework.security.oauth2.jwt.JwtClaimValidator;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.SupplierJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;

/**
 * An OAuth 2.0 resource server: every API and actuator request needs a bearer token from the
 * identity provider in SignInProperties, except the paths listed public here. A token is accepted
 * when its signature, issuer, audience and lifetime are right; its roles (the claim named by
 * OIDC_ROLES_CLAIM) become the authorities `ROLE_<role>`, so a method says `@PreAuthorize("hasRole(
 * 'Admin')")`. The frontend's pages and files are public. The API keeps no session and reads no
 * cookie, so there is no CSRF token to check.
 */
@Configuration
@EnableMethodSecurity
@EnableConfigurationProperties(SignInProperties.class)
public class SecurityConfig {

  /** API paths anyone may call. */
  static final String[] PUBLIC_API = {
    "/api/hello",
    "/api/auth-config",
    "/actuator/health/**",
    // The metrics scrape: the saved-entries counter is read with no token (locked acceptance C-0028).
    "/actuator/prometheus",
    "/v3/api-docs/**",
    "/swagger-ui/**",
    "/swagger-ui.html"
  };

  /** The shortest gap between two key refetches caused by a token that fails. */
  static final Duration REFETCH_GAP = Duration.ofMillis(200);

  @Bean
  SecurityFilterChain api(HttpSecurity http, SignInProperties signIn) throws Exception {
    http.authorizeHttpRequests(
            auth ->
                auth.requestMatchers(PUBLIC_API)
                    .permitAll()
                    // The sample's user read is public: protect it before it serves real data.
                    .requestMatchers(HttpMethod.GET, "/api/users/*")
                    .permitAll()
                    .requestMatchers("/api/**", "/actuator/**", "/v3/**")
                    .authenticated()
                    .anyRequest()
                    .permitAll())
        .oauth2ResourceServer(
            rs -> rs.jwt(jwt -> jwt.jwtAuthenticationConverter(roles(signIn.rolesClaim()))))
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(csrf -> csrf.disable());
    return http.build();
  }

  /** A token's roles, read from the claim named, as the authorities ROLE_<role>. */
  static JwtAuthenticationConverter roles(String claim) {
    JwtGrantedAuthoritiesConverter roles = new JwtGrantedAuthoritiesConverter();
    roles.setAuthoritiesClaimName(claim);
    roles.setAuthorityPrefix("ROLE_");
    JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(roles);
    return converter;
  }

  /**
   * The identity provider's keys, read when the first token arrives, so the application starts
   * without reaching it: from OIDC_JWK_SET_URI when it is set (a preview's backend reaches the
   * provider at another address than the browser does), else from the issuer's own document. With
   * no OIDC_ISSUER_URI every token is refused; with an issuer and no OIDC_AUDIENCE the application
   * refuses to start, since a token issued for another application would otherwise be accepted,
   * and with no OIDC_CLIENT_ID too, since the frontend could not sign in.
   */
  @Bean
  JwtDecoder jwtDecoder(SignInProperties signIn) {
    if (!signIn.enabled()) {
      return token -> {
        throw new BadJwtException("No identity provider is configured: set OIDC_ISSUER_URI.");
      };
    }
    if (signIn.audience().isBlank()) {
      throw new IllegalStateException(
          "OIDC_ISSUER_URI is set and OIDC_AUDIENCE is not: set the audience the API's tokens are"
              + " issued for (for Microsoft Entra ID, the app registration's client id).");
    }
    if (signIn.clientId().isBlank()) {
      throw new IllegalStateException(
          "OIDC_ISSUER_URI is set and OIDC_CLIENT_ID is not: set the client id the frontend signs"
              + " in as (for Microsoft Entra ID, the app registration's client id).");
    }
    OAuth2TokenValidator<Jwt> validator =
        new DelegatingOAuth2TokenValidator<>(
            JwtValidators.createDefaultWithIssuer(signIn.issuerUri()),
            new JwtClaimValidator<List<String>>(
                JwtClaimNames.AUD, aud -> aud != null && aud.contains(signIn.audience())));
    // The provider's keys are cached; a token that fails (a key replaced under the same id) clears
    // the cache and is tried once more, at most once every REFETCH_GAP, so bad tokens cannot make
    // the API refetch the keys on every request.
    Cache keys = new ConcurrentMapCache("jwks");
    SupplierJwtDecoder cached =
        new SupplierJwtDecoder(
            () -> {
              NimbusJwtDecoder decoder =
                  signIn.jwkSetUri().isBlank()
                      ? NimbusJwtDecoder.withIssuerLocation(signIn.issuerUri()).cache(keys).build()
                      : NimbusJwtDecoder.withJwkSetUri(signIn.jwkSetUri())
                          .cache(keys)
                          // The algorithms a provider signs with; discovery reads them from the keys.
                          .jwsAlgorithms(
                              algs ->
                                  algs.addAll(
                                      List.of(
                                          SignatureAlgorithm.RS256,
                                          SignatureAlgorithm.RS384,
                                          SignatureAlgorithm.RS512,
                                          SignatureAlgorithm.PS256,
                                          SignatureAlgorithm.PS384,
                                          SignatureAlgorithm.PS512,
                                          SignatureAlgorithm.ES256,
                                          SignatureAlgorithm.ES384,
                                          SignatureAlgorithm.ES512)))
                          .build();
              decoder.setJwtValidator(validator);
              return decoder;
            });
    AtomicLong lastRefetch = new AtomicLong();
    return token -> {
      try {
        return cached.decode(token);
      } catch (BadJwtException e) {
        long now = System.nanoTime();
        long last = lastRefetch.get();
        if (last != 0 && now - last < REFETCH_GAP.toNanos()) throw e;
        if (!lastRefetch.compareAndSet(last, now)) throw e;
        keys.clear();
        return cached.decode(token);
      }
    };
  }
}
