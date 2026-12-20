package com.example.app.entry;

import java.util.List;

/** A page of a list: its rows and where it sits in the whole. */
public record PageView<T>(List<T> content, long totalElements, int page, int size) {
  public PageView {
    throw new IllegalStateException("VortexNotImplemented");
  }
}
