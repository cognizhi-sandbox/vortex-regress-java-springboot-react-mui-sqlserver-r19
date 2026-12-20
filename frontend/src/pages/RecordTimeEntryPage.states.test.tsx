import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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

function setViewport(wide: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: wide,
    media: query,
    addEventListener: vi.fn<() => void>(),
    removeEventListener: vi.fn<() => void>(),
    addListener: vi.fn<() => void>(),
    removeListener: vi.fn<() => void>(),
  }));
}

function submit(date: string, hours: string, note = "") {
  fireEvent.change(screen.getByLabelText("Date"), { target: { value: date } });
  fireEvent.change(screen.getByLabelText("Hours"), { target: { value: hours } });
  if (note !== "") fireEvent.change(screen.getByLabelText(/Note/), { target: { value: note } });
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
}

describe("RecordTimeEntryPage states", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("shows the empty form: heading, copy, helpers, attributes, counter", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Record time entry");
    expect(
      screen.getByText("Log the hours you worked on a date, with a short note."),
    ).toBeDefined();
    expect(screen.getByText("Today or earlier")).toBeDefined();
    expect(screen.getByText("More than 0, up to 24")).toBeDefined();
    expect(screen.getByText("A few words on what you worked on.")).toBeDefined();
    expect(screen.getByText("0 / 500")).toBeDefined();
    expect(screen.getByText("(optional)")).toBeDefined();
    expect(screen.getByText("hours")).toBeDefined();
    expect(screen.getByText("Saved entries appear in Review entries straight away.")).toBeDefined();
    const date = screen.getByLabelText<HTMLInputElement>("Date");
    expect(date.type).toBe("date");
    expect(date.max).toBe(iso(0));
    expect(date.getAttribute("aria-describedby")).toBe("date-help");
    expect(date.id).toBe("f-date");
    const hours = screen.getByLabelText<HTMLInputElement>("Hours");
    expect(hours.type).toBe("number");
    expect(hours.min).toBe("0.25");
    expect(hours.max).toBe("24");
    expect(hours.step).toBe("0.25");
    expect(hours.getAttribute("inputmode")).toBe("decimal");
    expect(hours.placeholder).toBe("e.g. 7.5");
    expect(screen.getByLabelText<HTMLTextAreaElement>(/Note/).placeholder).toBe(
      "What did you work on?",
    );
    expect(screen.queryByText("Entry saved")).toBeNull();
    expect(screen.queryByText(/Fix \d/)).toBeNull();
    expect(screen.queryByText(/could not be saved/)).toBeNull();
    expect(screen.getByRole("button", { name: "Save" }).getAttribute("type")).toBe("submit");
  });

  it("counts the note's characters and flags the overflow", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText(/Note/), { target: { value: "abc" } });
    expect(screen.getByText("3 / 500")).toBeDefined();
    expect(screen.getByText("3 / 500").className).not.toContain("Mui-error");
    fireEvent.change(screen.getByLabelText(/Note/), { target: { value: "x".repeat(501) } });
    expect(screen.getByText("501 / 500").className).toContain("Mui-error");
    fireEvent.change(screen.getByLabelText(/Note/), { target: { value: "x".repeat(500) } });
    expect(screen.getByText("500 / 500").className).not.toContain("Mui-error");
  });

  it("links to Review entries in the header", () => {
    renderPage();
    expect(screen.getByRole("link", { name: "Review entries" }).getAttribute("href")).toBe(
      "/review-entries",
    );
  });

  it("shows the rules as a collapsed list on a narrow screen", () => {
    setViewport(false);
    const { container } = renderPage();
    const details = container.querySelector<HTMLElement>("details");
    if (details === null) throw new Error("no details");
    expect(container.querySelector("section")).toBeNull();
    expect(within(details).getByText("What you can record")).toBeDefined();
    expect(container.querySelectorAll("details li")).toHaveLength(5);
  });

  it("shows the rules as a card on a wide screen", () => {
    setViewport(true);
    const { container } = renderPage();
    expect(container.querySelector("details")).toBeNull();
    const section = container.querySelector("section");
    expect(section?.getAttribute("aria-labelledby")).toBe("rules-heading");
    expect(screen.getByRole("heading", { name: "What you can record" }).id).toBe("rules-heading");
    const items = Array.from(section?.querySelectorAll("li") ?? []).map((li) => li.textContent);
    expect(items).toEqual([
      "Hours more than 0 and at most 24, per entry. Quarter hours are fine, e.g. 7.25.",
      "Date today or earlier — not in the future.",
      "Note optional, up to 500 characters. Extra spaces are tidied when it’s saved.",
      "Several entries a day are fine — save one per piece of work.",
      "Locked weeks (Monday to Sunday) can’t take new entries.",
    ]);
  });

  it("summarises every invalid field, with its message, and focuses the field from the summary", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>());
    renderPage();
    submit("", "0", "x".repeat(501));
    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText("Fix 3 things before saving")).toBeDefined();
    expect(within(alert).getByText("Nothing has been saved.")).toBeDefined();
    const links = within(alert).getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual([
      "Date can’t be in the future",
      "Hours must be more than 0 and at most 24",
      "Note is over 500 characters",
    ]);
    expect(links.map((l) => l.getAttribute("href"))).toEqual(["#f-date", "#f-hours", "#f-note"]);
    fireEvent.click(within(alert).getAllByRole("link")[1] ?? document.body);
    expect(document.activeElement).toBe(screen.getByLabelText("Hours"));
    fireEvent.click(within(alert).getAllByRole("link")[0] ?? document.body);
    expect(document.activeElement).toBe(screen.getByLabelText("Date"));
    fireEvent.click(within(alert).getAllByRole("link")[2] ?? document.body);
    expect(document.activeElement).toBe(screen.getByLabelText(/Note/));
    expect(screen.getByText("Enter a date.")).toBeDefined();
    expect(screen.getByText("Hours must be more than 0 and at most 24.")).toBeDefined();
    expect(
      screen.getByText(/Note can be at most 500 characters. Remove 1 characters./),
    ).toBeDefined();
    expect(screen.queryByText("Today or earlier")).toBeNull();
    expect(screen.queryByText("More than 0, up to 24")).toBeNull();
    expect(screen.queryByText("A few words on what you worked on.")).toBeNull();
  });

  it("says 'thing' for one problem and marks only that field", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>());
    renderPage();
    submit(iso(0), "30");
    const alert = await screen.findByRole("alert");
    expect(within(alert).getByText("Fix 1 thing before saving")).toBeDefined();
    expect(screen.getByLabelText("Hours").getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByLabelText("Date").getAttribute("aria-invalid")).toBe("false");
    expect(screen.getByLabelText(/Note/).getAttribute("aria-invalid")).toBe("false");
    expect(screen.getByText("Today or earlier")).toBeDefined();
  });

  it("shows no summary before the first submit", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText("Hours"), { target: { value: "99" } });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("confirms a saved entry with its date, hours and note, then dismisses it", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () =>
        Response.json(
          { id: 1, date: "2026-12-18", hours: 2.5, note: "did work", createdAt: "x" },
          { status: 201 },
        ),
      ),
    );
    renderPage();
    submit("2026-12-18", "2.5", "did work");
    expect(await screen.findByText("Entry saved")).toBeDefined();
    expect(screen.getByText("Fri 18 Dec 2026")).toBeDefined();
    expect(screen.getByText("2.50 hours")).toBeDefined();
    expect(screen.getByText("did work")).toBeDefined();
    expect(screen.getByText("Date", { selector: "dt" })).toBeDefined();
    expect(screen.getByText("Hours", { selector: "dt" })).toBeDefined();
    expect(screen.getByText("Note", { selector: "dt" })).toBeDefined();
    expect(screen.getByText(/The form is clear for your next entry\./)).toBeDefined();
    expect(
      screen.getByRole("link", { name: "See it in Review entries" }).getAttribute("href"),
    ).toBe("/review-entries");
    expect(screen.getByLabelText<HTMLInputElement>("Date").value).toBe("");
    expect(screen.getByLabelText<HTMLTextAreaElement>(/Note/).value).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss confirmation" }));
    expect(screen.queryByText("Entry saved")).toBeNull();
  });

  it("shows a dash for an entry without a note and hides the confirmation on the next submit", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () =>
        Response.json(
          { id: 1, date: iso(0), hours: 1, note: null, createdAt: "x" },
          { status: 201 },
        ),
      ),
    );
    renderPage();
    submit(iso(0), "1");
    expect(await screen.findByText("—")).toBeDefined();
    expect(screen.getByText("1.00 hours")).toBeDefined();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => {
      expect(screen.queryByText("Entry saved")).toBeNull();
    });
  });

  it("shows Saving… and disables Save while the request is pending", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(() => new Promise<Response>(() => undefined)),
    );
    renderPage();
    submit(iso(0), "1");
    const button = await screen.findByRole("button", { name: "Saving…" });
    expect(button.hasAttribute("disabled")).toBe(true);
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });

  it("keeps the entered values and shows the error when the save fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>(async () => new Response("{}", { status: 500 })),
    );
    renderPage();
    submit(iso(0), "4");
    expect(await screen.findByText("Your entry could not be saved. Try again.")).toBeDefined();
    expect(screen.getByLabelText<HTMLInputElement>("Hours").value).toBe("4");
    expect(screen.queryByText("Entry saved")).toBeNull();
  });
});
