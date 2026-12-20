import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ReviewEntriesPage } from "./ReviewEntriesPage";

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

interface Row {
  id: number;
  userId: string;
  entryDate: string;
  hours: number;
  note: string | null;
  createdAt: string;
  locked: boolean;
}

const row = (id: number, hours: number, note: string, over: Partial<Row> = {}): Row => ({
  id,
  userId: "u",
  entryDate: "2026-12-10",
  hours,
  note,
  createdAt: "2026-12-10T00:00:00Z",
  locked: false,
  ...over,
});

interface World {
  roles?: string[];
  entries?: (url: URL) => Row[];
  totals?: (url: URL) => unknown;
  entriesStatus?: () => number;
}

function urlString(input: Parameters<typeof fetch>[0]): string {
  if (typeof input === "string") return input;
  return input instanceof URL ? input.href : input.url;
}

function rowOf(text: string): HTMLElement {
  const el = screen.getByText(text).closest<HTMLElement>("[role=row]");
  if (el === null) throw new Error(`no row holds ${text}`);
  return el;
}

function install(world: World = {}) {
  const calls: URL[] = [];
  const spy = vi.fn<typeof fetch>((input, init) => {
    const url = new URL(urlString(input), "http://x");
    calls.push(url);
    const json = (body: unknown, status = 200) =>
      Promise.resolve(new Response(JSON.stringify(body), { status }));
    if (url.pathname.endsWith("/api/me")) {
      return json({ subject: "s", name: "N", roles: world.roles ?? ["Reader"] });
    }
    if (url.pathname.endsWith("/daily-totals")) {
      return json(
        world.totals?.(url) ?? {
          content: [{ date: "2026-12-10", userId: null, totalHours: 7 }],
          totalElements: 1,
          page: 0,
          size: 50,
          holidays: [],
          holidaysAvailable: true,
        },
      );
    }
    if (url.pathname.includes("/weeks/")) return json({}, init?.method === "POST" ? 201 : 405);
    const status = world.entriesStatus?.() ?? 200;
    if (status !== 200) return json({}, status);
    const rows = world.entries?.(url) ?? [row(1, 4, "alpha")];
    return json({ content: rows, totalElements: rows.length, page: 0, size: 20 });
  });
  vi.stubGlobal("fetch", spy);
  return { calls, spy };
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ReviewEntriesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("ReviewEntriesPage", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("with no entries it shows the shared empty frame", async () => {
    install({ entries: () => [] });
    renderPage();
    expect(await screen.findByTestId("empty-frame")).toBeTruthy();
    expect(screen.getByText("No time entries yet")).toBeTruthy();
  });

  it("a failed load shows the shared error frame and Retry loads again", async () => {
    let failing = true;
    install({ entriesStatus: () => (failing ? 500 : 200) });
    renderPage();
    expect(await screen.findByTestId("error-frame")).toBeTruthy();
    failing = false;
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("alpha")).toBeTruthy();
    expect(screen.queryByTestId("error-frame")).toBeNull();
  });

  it("[CGNZ96-C-0008] lists the entries newest first by default and asks for that order", async () => {
    const { calls } = install({ entries: () => [row(2, 1, "newest"), row(1, 1, "oldest")] });
    renderPage();
    await screen.findByText("newest");
    const list = calls.find((u) => u.pathname.endsWith("/api/entries"));
    expect(list?.searchParams.get("sort")).toBe("entryDate,desc");
    expect(list?.searchParams.get("scope")).toBeNull();
  });

  it("[CGNZ96-C-0009] clicking Hours sorts by hours ascending, then descending", async () => {
    const { calls } = install({
      entries: (url) => {
        const dir = url.searchParams.get("sort");
        const five = row(1, 5, "five");
        const two = row(2, 2, "two");
        const eight = row(3, 8, "eight");
        if (dir === "hours,asc") return [two, five, eight];
        if (dir === "hours,desc") return [eight, five, two];
        return [five, two, eight];
      },
    });
    renderPage();
    await screen.findByText("five");
    const header = screen.getByRole("columnheader", { name: /hours/i });
    fireEvent.click(within(header).getByText(/hours/i));
    await waitFor(() => {
      expect(calls.some((u) => u.searchParams.get("sort") === "hours,asc")).toBe(true);
    });
    await waitFor(() => {
      const cells = screen.getAllByRole("gridcell", { name: /^(two|five|eight)$/ });
      expect(cells.map((c) => c.textContent)).toEqual(["two", "five", "eight"]);
    });
    fireEvent.click(
      within(screen.getByRole("columnheader", { name: /hours/i })).getByText(/hours/i),
    );
    await waitFor(() => {
      const cells = screen.getAllByRole("gridcell", { name: /^(two|five|eight)$/ });
      expect(cells.map((c) => c.textContent)).toEqual(["eight", "five", "two"]);
    });
  });

  it("[CGNZ96-C-0017] an entry in a locked week is marked Locked, an open one is not", async () => {
    install({ entries: () => [row(1, 2, "shut", { locked: true }), row(2, 2, "free")] });
    renderPage();
    await screen.findByText("shut");
    const shut = rowOf("shut");
    const free = rowOf("free");
    expect(within(shut).getByText("Locked")).toBeTruthy();
    expect(within(free).queryByText("Locked")).toBeNull();
  });

  it("[CGNZ96-C-0018] a Reader is not offered Everyone's entries or Lock a week", async () => {
    const { calls } = install({ roles: ["Reader"] });
    renderPage();
    await screen.findByText("alpha");
    await waitFor(() => {
      expect(calls.some((u) => u.pathname.endsWith("/api/me"))).toBe(true);
    });
    expect(screen.queryByLabelText("Everyone's entries")).toBeNull();
    expect(screen.queryByRole("button", { name: /lock a week/i })).toBeNull();
  });

  it("[CGNZ96-C-0011] an Admin turning on Everyone's entries reloads the table and chart for everyone", async () => {
    const { calls } = install({
      roles: ["Admin"],
      entries: (url) =>
        url.searchParams.get("scope") === "everyone" ? [row(9, 3, "theirs")] : [row(1, 1, "mine")],
    });
    renderPage();
    await screen.findByText("mine");
    fireEvent.click(await screen.findByRole("switch", { name: "Everyone's entries" }));
    expect(await screen.findByText("theirs")).toBeTruthy();
    expect(
      calls.some(
        (u) => u.pathname.endsWith("/daily-totals") && u.searchParams.get("scope") === "everyone",
      ),
    ).toBe(true);
  });

  it("[CGNZ96-C-0012] turning Everyone's entries off shows only the Admin's own again", async () => {
    install({
      roles: ["Admin"],
      entries: (url) =>
        url.searchParams.get("scope") === "everyone" ? [row(9, 3, "theirs")] : [row(1, 1, "mine")],
    });
    renderPage();
    await screen.findByText("mine");
    const toggle = await screen.findByRole("switch", { name: "Everyone's entries" });
    fireEvent.click(toggle);
    await screen.findByText("theirs");
    fireEvent.click(toggle);
    expect(await screen.findByText("mine")).toBeTruthy();
    expect(screen.queryByText("theirs")).toBeNull();
  });

  it("[CGNZ96-C-0013] a public holiday is named on the chart", async () => {
    install({
      totals: () => ({
        content: [{ date: "2026-12-10", userId: null, totalHours: 5 }],
        totalElements: 1,
        page: 0,
        size: 50,
        holidays: [{ date: "2026-12-10", name: "Test Holiday" }],
        holidaysAvailable: true,
      }),
    });
    renderPage();
    expect((await screen.findAllByText(/Test Holiday/)).length).toBeGreaterThan(0);
    expect(screen.queryByText("Holiday marks are unavailable")).toBeNull();
  });

  it("[CGNZ96-C-0016] when holidays are unavailable the chart stays and a status says so", async () => {
    install({
      totals: () => ({
        content: [{ date: "2026-12-10", userId: null, totalHours: 5 }],
        totalElements: 1,
        page: 0,
        size: 50,
        holidays: [],
        holidaysAvailable: false,
      }),
    });
    renderPage();
    const note = await screen.findByText("Holiday marks are unavailable");
    expect(note.closest('[role="status"]')).not.toBeNull();
    expect(screen.getByRole("img", { name: /bar chart of total hours per day/i })).toBeTruthy();
    expect(screen.queryByTestId("error-frame")).toBeNull();
  });

  it("[CGNZ96-C-0020] an Admin locks the chosen week after confirming", async () => {
    const { calls, spy } = install({ roles: ["Admin"] });
    renderPage();
    await screen.findByText("alpha");
    fireEvent.click(await screen.findByRole("button", { name: /^lock a week$/i }));
    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText(/can’t be undone/i)).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: /^lock week of/i }));
    await waitFor(() => {
      expect(calls.some((u) => /\/weeks\/\d{4}-\d{2}-\d{2}\/lock$/.test(u.pathname))).toBe(true);
    });
    const post = spy.mock.calls.find(([u]) => urlString(u).includes("/weeks/"));
    expect(post?.[1]?.method).toBe("POST");
  });

  it("[CGNZ96-C-0024] the page offers no unlock", async () => {
    install({ roles: ["Admin"], entries: () => [row(1, 2, "shut", { locked: true })] });
    renderPage();
    await screen.findByText("shut");
    expect(screen.queryByRole("button", { name: /unlock/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /unlock/i })).toBeNull();
  });
});
