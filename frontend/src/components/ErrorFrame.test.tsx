import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ErrorFrame } from "./ErrorFrame";
import { LoadingFrame } from "./LoadingFrame";

describe("ErrorFrame", () => {
  it("[CGNZ96-C-0005] a failed load shows the error frame and retry loads the data", async () => {
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("boom"))
      .mockResolvedValue("loaded content");
    function Page() {
      const q = useQuery({ queryKey: ["err"], queryFn: load });
      if (q.isPending) return <LoadingFrame />;
      if (q.isError)
        return <ErrorFrame message="Could not load" onRetry={() => void q.refetch()} />;
      return <p>{q.data}</p>;
    }
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <Page />
      </QueryClientProvider>,
    );
    const frame = await screen.findByTestId("error-frame");
    expect(frame.textContent).toContain("Could not load");
    fireEvent.click(screen.getByRole("button", { name: /retry/i }));
    expect(await screen.findByText("loaded content")).toBeDefined();
    expect(screen.queryByTestId("error-frame")).toBeNull();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("[CGNZ96-C-0005] announces the failure to assistive technology", () => {
    render(<ErrorFrame onRetry={() => undefined} />);
    expect(screen.getByRole("alert")).toBeDefined();
  });
});
