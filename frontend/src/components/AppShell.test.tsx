import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { AppShell } from "./AppShell";

const signIn = vi.hoisted(() => ({
  state: {
    enabled: true,
    isLoading: false,
    isSignedIn: false,
    error: null as string | null,
    signIn: vi.fn<() => void>(),
    signOut: vi.fn<() => void>(),
  },
}));
vi.mock("../auth/session", () => ({ useSignIn: () => signIn.state }));

function shell() {
  const router = createMemoryRouter([
    { element: <AppShell />, children: [{ path: "/", element: <p>Home page</p> }] },
  ]);
  return render(<RouterProvider router={router} />);
}

describe("AppShell", () => {
  it("[CGNZ96-C-0003] renders the page inside the shared header, navigation and footer", () => {
    shell();
    const main = screen.getByRole("main");
    expect(main.textContent).toContain("Home page");
    expect(screen.getByRole("banner")).toBeDefined();
    expect(screen.getByRole("contentinfo")).toBeDefined();
    const nav = screen.getByRole("navigation");
    expect(main.contains(nav)).toBe(false);
  });

  it("[CGNZ96-C-0002] the navigation links home and to both primary areas", () => {
    shell();
    const nav = screen.getByRole("navigation");
    const hrefs = within(nav)
      .getAllByRole("link")
      .map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(expect.arrayContaining(["/", "/record-time-entry", "/review-entries"]));
    expect(within(nav).getByRole("link", { name: /^home$/i })).toBeDefined();
  });

  it("offers the provider when there is no session", async () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: false, isLoading: false };
    shell();
    expect(screen.getByText("Home page")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Sign out" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(signIn.state.signIn).toHaveBeenCalled();
  });

  it("offers to leave during a session", async () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: true };
    shell();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Sign out" }));
    expect(signIn.state.signOut).toHaveBeenCalled();
  });

  it("offers neither while the answer is read, or with no provider", () => {
    signIn.state = { ...signIn.state, enabled: true, isSignedIn: false, isLoading: true };
    const { unmount } = shell();
    expect(screen.queryByRole("button", { name: "Sign in" })).toBeNull();
    unmount();
    signIn.state = { ...signIn.state, enabled: false, isLoading: false, isSignedIn: true };
    shell();
    expect(screen.queryByRole("button", { name: /Sign (in|out)/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Account" })).toBeDefined();
  });
});
