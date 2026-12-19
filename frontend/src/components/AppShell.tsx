import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import SvgIcon from "@mui/material/SvgIcon";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";

import { useSignIn } from "../auth/session";

const RAIL_WIDTH = 240;

/** The one global navigation: later features add an entry here, never a second menu. */
export const primaryAreas = [
  {
    label: "Record a time entry",
    to: "/record-time-entry",
    description:
      "Log the hours you worked on a date, with a short note. Hours run from more than 0 up to 24, and dates can’t be in the future.",
  },
  {
    label: "Review entries",
    to: "/review-entries",
    description:
      "See your entries newest first in a sortable table, and your total hours per day on a chart with public holidays marked.",
  },
];
const navItems = [{ label: "Home", to: "/" }, ...primaryAreas];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Box sx={{ p: 1.5 }}>
      <Typography
        component={Link}
        to="/"
        onClick={onNavigate}
        sx={{
          display: "block",
          px: 1,
          pt: 0.5,
          pb: 2.5,
          fontWeight: 700,
          color: "text.primary",
          textDecoration: "none",
        }}
      >
        Time entries
      </Typography>
      <Box component="nav" aria-label="Primary">
        <List disablePadding>
          {navItems.map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              end={item.to === "/"}
              onClick={onNavigate}
              sx={{
                borderRadius: 1,
                height: 40,
                mb: 0.25,
                color: "text.secondary",
                "&.active": {
                  bgcolor: "primary.main",
                  color: "primary.contrastText",
                  "&:hover": { bgcolor: "primary.dark" },
                },
              }}
            >
              <ListItemText
                primary={item.label}
                slotProps={{ primary: { sx: { fontWeight: 500, fontSize: "0.875rem" } } }}
              />
            </ListItemButton>
          ))}
        </List>
      </Box>
    </Box>
  );
}

/** The frame every page sits in: header, left navigation, the page, and a footer. */
export function AppShell() {
  const signIn = useSignIn();
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Drawer
        variant="permanent"
        sx={{
          width: RAIL_WIDTH,
          flexShrink: 0,
          "@media (max-width:899.95px)": { display: "none" },
          "& .MuiDrawer-paper": { width: RAIL_WIDTH, boxSizing: "border-box" },
        }}
      >
        <NavList />
      </Drawer>
      <Drawer
        variant="temporary"
        open={open}
        onClose={() => setOpen(false)}
        sx={{ "& .MuiDrawer-paper": { width: RAIL_WIDTH } }}
      >
        <NavList onNavigate={() => setOpen(false)} />
      </Drawer>
      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <Box
          component="header"
          sx={{
            height: 56,
            flex: "none",
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            px: { xs: 1, md: 3 },
            bgcolor: "background.paper",
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <IconButton
            aria-label="Open navigation"
            onClick={() => setOpen(true)}
            sx={{ display: { md: "none" } }}
          >
            <SvgIcon>
              <path d="M3 6h18M3 12h18M3 18h18" fill="none" stroke="currentColor" strokeWidth="2" />
            </SvgIcon>
          </IconButton>
          <Typography
            component={Link}
            to="/"
            sx={{
              display: { md: "none" },
              fontWeight: 700,
              color: "text.primary",
              textDecoration: "none",
            }}
          >
            Time entries
          </Typography>
          <Box sx={{ ml: "auto", display: "flex", alignItems: "center", gap: 1 }}>
            <Button
              component={NavLink}
              to="/account"
              color="inherit"
              sx={{ textTransform: "none" }}
            >
              Account
            </Button>
            {signIn.enabled && signIn.isSignedIn && (
              <Button onClick={signIn.signOut} sx={{ textTransform: "none" }}>
                Sign out
              </Button>
            )}
            {signIn.enabled && !signIn.isSignedIn && !signIn.isLoading && (
              <Button variant="contained" onClick={signIn.signIn} sx={{ textTransform: "none" }}>
                Sign in
              </Button>
            )}
          </Box>
        </Box>
        <Box component="main" id="main" sx={{ flex: 1 }}>
          <Outlet />
        </Box>
        <Box
          component="footer"
          sx={{
            flex: "none",
            display: "flex",
            gap: 2,
            px: { xs: 2, md: 4 },
            py: 1.75,
            fontSize: "0.75rem",
            color: "text.secondary",
            bgcolor: "background.paper",
            borderTop: 1,
            borderColor: "divider",
          }}
        >
          <span>Time entries</span>
          <Box component="span" sx={{ ml: "auto" }}>
            Need help? Contact your administrator
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
