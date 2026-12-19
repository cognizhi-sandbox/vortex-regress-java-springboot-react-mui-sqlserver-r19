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

function bodyOf(init: RequestInit | undefined): string {
  return typeof init?.body === "string" ? init.body : "";
}

function iso(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <RecordTimeEntryPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function fill(date: string, hours: string, note = "") {
  fireEvent.change(screen.getByLabelText("Date"), { target: { value: date } });
  fireEvent.change(screen.getByLabelText("Hours"), { target: { value: hours } });
  if (note !== "") fireEvent.change(screen.getByLabelText(/Note/), { target: { value: note } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
}

async function expectInvalid(label: string) {
  await waitFor(() => {
    expect(screen.getByLabelText(new RegExp(label)).getAttribute("aria-invalid")).toBe("true");
  });
}

describe("RecordTimeEntryPage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("[CGNZ96-C-0038] blocks hours 25 and sends no request", async () => {
    const fetchSpy = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchSpy);
    renderPage();
    fill(iso(0), "25");
    await expectInvalid("Hours");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("[CGNZ96-C-0039] blocks a future date and sends no request", async () => {
    const fetchSpy = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchSpy);
    renderPage();
    fill(iso(2), "3");
    await expectInvalid("Date");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("blocks a note over 500 characters", async () => {
    const fetchSpy = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchSpy);
    renderPage();
    fill(iso(0), "1", "x".repeat(501));
    await expectInvalid("Note");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("saves a valid entry, confirms it and clears the form", async () => {
    const fetchSpy = vi.fn<typeof fetch>(async () =>
      Response.json(
        { id: 1, date: iso(0), hours: 2.5, note: "work", createdAt: "2026-12-19T10:00:00Z" },
        { status: 201 },
      ),
    );
    vi.stubGlobal("fetch", fetchSpy);
    renderPage();
    fill(iso(0), "2.5", "work");
    expect(await screen.findByText("Entry saved")).toBeDefined();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const call = fetchSpy.mock.calls[0];
    expect(call?.[1]?.method).toBe("POST");
    expect(JSON.parse(bodyOf(call?.[1]))).toEqual({ date: iso(0), hours: 2.5, note: "work" });
    await waitFor(() => {
      expect(screen.getByLabelText<HTMLInputElement>("Hours").value).toBe("");
    });
  });

  it("shows an error when the server refuses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () => new Response("{}", { status: 500 })),
    );
    renderPage();
    fill(iso(0), "1");
    expect(await screen.findByText(/could not be saved/i)).toBeDefined();
  });
});
