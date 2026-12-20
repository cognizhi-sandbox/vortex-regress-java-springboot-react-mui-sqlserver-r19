import Box from "@mui/material/Box";
import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router";

import { SignInProvider } from "./auth/session";
import { AppShell } from "./components/AppShell";
import { EmptyFrame } from "./components/EmptyFrame";
import { type AuthConfig } from "./lib/api";
import { retryAfterSignIn } from "./lib/review";
import { AccountPage } from "./pages/AccountPage";
import { LandingPage } from "./pages/LandingPage";
import { RecordTimeEntryPage } from "./pages/RecordTimeEntryPage";
import { ReviewEntriesPage } from "./pages/ReviewEntriesPage";
import { theme } from "./theme";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: retryAfterSignIn } },
});

const router = createBrowserRouter(
  [
    {
      element: <AppShell />,
      children: [
        { path: "/", element: <LandingPage /> },
        { path: "/record-time-entry", element: <RecordTimeEntryPage /> },
        { path: "/review-entries", element: <ReviewEntriesPage /> },
        { path: "/account", element: <AccountPage /> },
        {
          path: "*",
          element: (
            <Box sx={{ p: 4 }}>
              <EmptyFrame title="Page not found" hint="This page does not exist (yet)." />
            </Box>
          ),
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);

export function App({ signIn }: { signIn: AuthConfig }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SignInProvider config={signIn}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </SignInProvider>
    </ThemeProvider>
  );
}
