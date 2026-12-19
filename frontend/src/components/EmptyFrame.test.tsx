import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EmptyFrame } from "./EmptyFrame";

function Page() {
  const q = useQuery({ queryKey: ["empty"], queryFn: async () => [] as string[] });
  if (!q.isSuccess) return null;
  return q.data.length === 0 ? (
    <EmptyFrame title="No entries yet" hint="Record one to get started" />
  ) : (
    <p>content</p>
  );
}

describe("EmptyFrame", () => {
  it("[CGNZ96-C-0004] a page with no data renders the shared empty frame", async () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Page />
      </QueryClientProvider>,
    );
    const frame = await screen.findByTestId("empty-frame");
    expect(frame.textContent).toContain("No entries yet");
    expect(frame.textContent).toContain("Record one to get started");
    expect(screen.queryByText("content")).toBeNull();
  });
});
