import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LoadingFrame } from "./LoadingFrame";

describe("LoadingFrame", () => {
  it("[CGNZ96-C-0004] shows a labelled progress indicator", () => {
    render(<LoadingFrame label="Loading entries" />);
    expect(screen.getByRole("progressbar", { name: "Loading entries" })).toBeDefined();
  });
});
