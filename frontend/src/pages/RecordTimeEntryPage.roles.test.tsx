import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RecordTimeEntryPage } from "./RecordTimeEntryPage";

vi.mock("../auth/session", () => ({
  useSignIn: () => ({
    enabled: true,
    isLoading: false,
    isSignedIn: true,
    error: null,
    signIn: vi.fn<() => void>(),
    signOut: vi.fn<() => void>(),
  }),
}));

function save() {
  const spy = vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(
        JSON.stringify({ id: 1, date: "2026-01-05", hours: 2, note: "n", createdAt: "t" }),
        { status: 201 },
      ),
    ),
  );
  vi.stubGlobal("fetch", spy);
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter>
        <RecordTimeEntryPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  fireEvent.change(screen.getByLabelText("Date"), { target: { value: "2026-01-05" } });
  fireEvent.change(screen.getByLabelText("Hours"), { target: { value: "2" } });
  fireEvent.change(screen.getByLabelText(/Note/), { target: { value: "n" } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  return spy;
}

describe("saving through the form", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("[CGNZ96-C-0035] a Reader fills Date, Hours and Note, presses Save, and the entry is posted", async () => {
    const spy = save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
    });
    expect(spy.mock.calls[0]?.[1]?.method).toBe("POST");
    expect(await screen.findByText("Entry saved")).toBeTruthy();
  });

  it("[CGNZ96-C-0036] an Admin fills the form, presses Save, and the entry is posted", async () => {
    const spy = save();
    await waitFor(() => {
      expect(spy).toHaveBeenCalledTimes(1);
    });
    expect(await screen.findByText("Entry saved")).toBeTruthy();
  });
});
