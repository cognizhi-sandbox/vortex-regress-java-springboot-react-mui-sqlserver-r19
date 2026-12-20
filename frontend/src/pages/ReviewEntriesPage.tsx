import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import Container from "@mui/material/Container";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import FormControlLabel from "@mui/material/FormControlLabel";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { lazy, Suspense, useState } from "react";
import { Link as RouterLink } from "react-router";

import { RequireSignIn } from "../auth/RequireSignIn";
import { useSignIn } from "../auth/session";
import { LoadingFrame } from "../components/LoadingFrame";
import { fetchMe } from "../lib/api";
import { todayIso } from "../lib/entries";
import { addDays, formatDay, lockWeek, mondayOf } from "../lib/review";

// The grid and the chart are most of the bundle: they load after the page itself is shown.
const Chart = lazy(async () => ({ default: (await import("./ReviewEntriesPage.parts")).Chart }));
const EntriesTable = lazy(async () => ({
  default: (await import("./ReviewEntriesPage.parts")).EntriesTable,
}));

const CHART_WEEKS_BACK = 3;

function lockChoices(today: string): string[] {
  const thisWeek = mondayOf(today);
  return Array.from({ length: 8 }, (_, i) => addDays(thisWeek, -7 * i));
}

function LockWeekDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [today] = useState(todayIso);
  const choices = lockChoices(today);
  const [monday, setMonday] = useState(choices[0] ?? mondayOf(today));
  const client = useQueryClient();
  const lock = useMutation({
    mutationFn: lockWeek,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["entries"] });
      onClose();
    },
  });
  const sunday = addDays(monday, 6);
  return (
    <Dialog
      open={open}
      onClose={onClose}
      role="alertdialog"
      aria-labelledby="lock-title"
      aria-describedby="lock-warning"
      fullWidth
      maxWidth={false}
      slotProps={{ paper: { sx: { maxWidth: 520 } } }}
    >
      <DialogTitle id="lock-title">Lock a week</DialogTitle>
      <DialogContent>
        <Typography color="text.secondary">
          Weeks run Monday to Sunday. Choose the week to lock.
        </Typography>
        <TextField
          select
          fullWidth
          size="small"
          label="Week starting (Monday)"
          value={monday}
          onChange={(e) => {
            setMonday(e.target.value);
          }}
          helperText="Defaults to this week."
          sx={{ mt: 2 }}
        >
          {choices.map((c) => (
            <MenuItem key={c} value={c}>
              {formatDay(c)} to {formatDay(addDays(c, 6))}
            </MenuItem>
          ))}
        </TextField>
        <Alert severity="warning" id="lock-warning" sx={{ mt: 2 }}>
          <b>Locking can’t be undone.</b> Nobody, including Admins, will be able to add or change
          entries dated {formatDay(monday, true)} – {formatDay(sunday, true)}. Those entries stay
          visible, marked Locked.
        </Alert>
        {lock.isError && (
          <Alert severity="error" sx={{ mt: 2 }}>
            The week could not be locked. It may already be locked.
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={lock.isPending}
          onClick={() => {
            lock.mutate(monday);
          }}
        >
          Lock week of {formatDay(monday, true)}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function ReviewBody() {
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  const isAdmin = me.data?.roles.includes("Admin") ?? false;
  const [everyoneOn, setEveryoneOn] = useState(false);
  const [lockOpen, setLockOpen] = useState(false);
  const everyone = isAdmin && everyoneOn;
  const [today] = useState(todayIso);
  const from = addDays(mondayOf(today), -7 * CHART_WEEKS_BACK);

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h1" sx={{ fontSize: { xs: "1.375rem", md: "1.5rem" } }}>
            Review entries
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {isAdmin
              ? "Entries newest first and total hours per day. Lock a week to stop its entries changing."
              : "Your entries newest first, and your total hours per day."}
          </Typography>
        </Box>
        <Box sx={{ ml: "auto", display: { xs: "none", md: "flex" }, gap: 1 }}>
          {isAdmin && (
            <Button
              variant="outlined"
              onClick={() => {
                setLockOpen(true);
              }}
            >
              Lock a week
            </Button>
          )}
          <Button component={RouterLink} to="/record-time-entry" variant="contained">
            Record time entry
          </Button>
        </Box>
      </Box>
      <Box sx={{ display: { xs: "flex", md: "none" }, flexDirection: "column", gap: 1, mb: 2 }}>
        <Button component={RouterLink} to="/record-time-entry" variant="contained" fullWidth>
          Record time entry
        </Button>
        {isAdmin && (
          <Button
            variant="outlined"
            fullWidth
            onClick={() => {
              setLockOpen(true);
            }}
          >
            Lock a week
          </Button>
        )}
      </Box>
      {isAdmin && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
            px: 2,
            py: 1,
            mb: 2,
            bgcolor: "background.paper",
            border: 1,
            borderColor: "divider",
            borderRadius: 1,
          }}
        >
          <FormControlLabel
            sx={{ m: 0, fontWeight: 600 }}
            control={
              <Switch
                checked={everyoneOn}
                onChange={(e) => {
                  setEveryoneOn(e.target.checked);
                }}
                slotProps={{
                  input: { "aria-label": "Everyone's entries", role: "switch" },
                }}
              />
            }
            label={
              <Box component="span" sx={{ fontWeight: 600 }}>
                Everyone’s entries
              </Box>
            }
          />
          <Typography variant="body2" color="text.secondary">
            {everyoneOn
              ? "Showing entries and totals from all users. Turn off to see only yours."
              : "Showing only your entries. Turn on to see all users."}
          </Typography>
          <Chip label="Admin" size="small" color="secondary" sx={{ ml: "auto" }} />
        </Box>
      )}
      <Box sx={{ display: "grid", gap: 3 }}>
        <Suspense fallback={<LoadingFrame label="Loading chart" />}>
          <Chart from={from} to={today} everyone={everyone} />
        </Suspense>
        <Suspense fallback={<LoadingFrame label="Loading entries" />}>
          <EntriesTable everyone={everyone} />
        </Suspense>
      </Box>
      {isAdmin && (
        <LockWeekDialog
          open={lockOpen}
          onClose={() => {
            setLockOpen(false);
          }}
        />
      )}
    </>
  );
}

/** The Review entries page: the user's entries, hours per day with holidays, and Admin controls. */
export function ReviewEntriesPage() {
  const signedIn = useSignIn().isSignedIn;
  return (
    <Container
      maxWidth="lg"
      disableGutters
      sx={{ px: { xs: 2, md: 4 }, py: 3, typography: "body2", lineHeight: 1.5 }}
    >
      {!signedIn && (
        <Typography variant="h1" sx={{ fontSize: { xs: "1.375rem", md: "1.5rem" }, mb: 3 }}>
          Review entries
        </Typography>
      )}
      <RequireSignIn>
        <ReviewBody />
      </RequireSignIn>
    </Container>
  );
}
