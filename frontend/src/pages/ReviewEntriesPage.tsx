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
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import { BarChart } from "@mui/x-charts/BarChart";
import {
  DataGrid,
  type GridColDef,
  type GridPaginationModel,
  type GridRenderCellParams,
  type GridSortModel,
} from "@mui/x-data-grid";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link as RouterLink } from "react-router";

import { RequireSignIn } from "../auth/RequireSignIn";
import { useSignIn } from "../auth/session";
import { EmptyFrame } from "../components/EmptyFrame";
import { ErrorFrame } from "../components/ErrorFrame";
import { LoadingFrame } from "../components/LoadingFrame";
import { fetchMe } from "../lib/api";
import { todayIso } from "../lib/entries";
import {
  addDays,
  type EntryRow,
  fetchDailyTotals,
  fetchEntries,
  lockWeek,
  mondayOf,
  retryOnlyAfter401,
} from "../lib/review";

const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const CHART_WEEKS_BACK = 3;

/** "2026-12-18" as `Fri 18 Dec 2026` (or without the weekday and year when `short`). */
function formatDay(day: string, short = false): string {
  const [y, m, d] = day.split("-").map(Number);
  const text = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1)
    .toLocaleDateString(
      "en-GB",
      short
        ? { day: "numeric", month: "short" }
        : { weekday: "short", day: "numeric", month: "short", year: "numeric" },
    )
    .replace(",", "");
  return text;
}

function hoursText(hours: number): string {
  return `${String(hours)} h`;
}

function LockedMark() {
  return (
    <Chip
      size="small"
      label="Locked"
      sx={{ bgcolor: "action.hover", color: "text.primary", fontWeight: 600 }}
    />
  );
}

function Chart({ from, to, everyone }: { from: string; to: string; everyone: boolean }) {
  const theme = useTheme();
  const totals = useQuery({
    queryKey: ["daily-totals", from, to, everyone],
    queryFn: () => fetchDailyTotals(from, to, everyone),
    placeholderData: keepPreviousData,
  });
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) days.push(d);
  const data = totals.data;
  const hours = new Map<string, number>();
  for (const t of data?.content ?? []) hours.set(t.date, (hours.get(t.date) ?? 0) + t.totalHours);
  const holidays = data?.holidays ?? [];
  const holidayDates = new Set(holidays.map((h) => h.date));
  const label = `Bar chart of total hours per day, ${formatDay(from)} to ${formatDay(to)}`;

  return (
    <Box
      component="section"
      aria-labelledby="chart-title"
      sx={{
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        px: { xs: 2, md: 2.5 },
        pt: 2,
        pb: 1.5,
      }}
    >
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2 }}>
        <Box>
          <Typography component="h2" id="chart-title" sx={{ fontSize: "1rem", fontWeight: 600 }}>
            {everyone ? "Hours per day · all users" : "Hours per day"}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {formatDay(from)} – {formatDay(to)}
          </Typography>
        </Box>
        <Box
          sx={{
            ml: { md: "auto" },
            display: "flex",
            gap: 2,
            alignItems: "center",
            color: "text.secondary",
            fontSize: 12,
          }}
        >
          <Box component="span">
            <Box
              component="span"
              sx={{
                display: "inline-block",
                width: 12,
                height: 12,
                borderRadius: "3px",
                mr: 0.75,
                bgcolor: "primary.main",
              }}
            />
            {everyone ? "Total hours, all users" : "Your hours"}
          </Box>
          {holidays.length > 0 && (
            <Box component="span">
              <Box
                component="span"
                sx={{
                  display: "inline-block",
                  width: 12,
                  height: 12,
                  borderRadius: "3px",
                  mr: 0.75,
                  bgcolor: "warning.main",
                }}
              />
              Public holiday
            </Box>
          )}
        </Box>
      </Box>
      {data?.holidaysAvailable === false && (
        <Alert severity="info" role="status" sx={{ mb: 1.5 }}>
          Holiday marks are unavailable
        </Alert>
      )}
      {totals.isError ? (
        <Alert severity="error" role="alert">
          The chart could not be loaded.
        </Alert>
      ) : (
        <Box role="img" aria-label={label}>
          <BarChart
            height={200}
            hideLegend
            xAxis={[
              {
                scaleType: "band",
                data: days,
                valueFormatter: (day: string, ctx: { location: string }) =>
                  ctx.location === "tick" ? String(Number(day.slice(8))) : formatDay(day, true),
                tickLabelInterval: () => true,
                colorMap: {
                  type: "ordinal",
                  values: days,
                  colors: days.map((d) =>
                    holidayDates.has(d) ? theme.palette.warning.main : theme.palette.primary.main,
                  ),
                },
              },
            ]}
            series={[
              {
                data: days.map((d) => hours.get(d) ?? 0),
                label: "Hours",
                valueFormatter: (v: number | null) => hoursText(v ?? 0),
              },
            ]}
          />
        </Box>
      )}
      {holidays.length > 0 && (
        <Box
          component="ul"
          aria-label="Public holidays in this range"
          sx={{ listStyle: "none", m: 0, mt: 1, p: 0, display: "flex", flexWrap: "wrap", gap: 1 }}
        >
          {holidays.map((h) => (
            <Box component="li" key={h.date}>
              <Chip
                size="small"
                label={`${formatDay(h.date, true)} · ${h.name}`}
                sx={{ bgcolor: "warning.light", color: "warning.dark", fontWeight: 600 }}
              />
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

function EntriesTable({ everyone }: { everyone: boolean }) {
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down("md"));
  const [paging, setPaging] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [sorting, setSorting] = useState<GridSortModel>([{ field: "entryDate", sort: "desc" }]);
  const sortField = sorting[0]?.field ?? "entryDate";
  const sortDir = sorting[0]?.sort ?? "desc";
  const entries = useQuery({
    queryKey: ["entries", everyone, paging.page, paging.pageSize, sortField, sortDir],
    queryFn: () =>
      fetchEntries({
        page: paging.page,
        size: paging.pageSize,
        sortField,
        sortDir,
        everyone,
      }),
    placeholderData: keepPreviousData,
    retry: retryOnlyAfter401,
  });

  if (entries.isError) {
    return (
      <ErrorFrame
        message="Something went wrong on our side. Nothing you saved is lost — try again."
        onRetry={() => {
          void entries.refetch();
        }}
      />
    );
  }
  if (entries.data === undefined) return <LoadingFrame label="Loading entries" />;

  const rows = entries.data.content;
  if (entries.data.fromList === true && rows.length === 0) return <EmptyEntries />;
  const total = entries.data.totalElements;
  const columns: GridColDef<EntryRow>[] = [
    {
      field: "entryDate",
      headerName: "Date",
      width: 190,
      sortingOrder: ["asc", "desc"],
      valueFormatter: (v: string) => formatDay(v),
      cellClassName: "mono",
    },
    ...(everyone
      ? [
          {
            field: "userId",
            headerName: "Person",
            width: 200,
            sortable: false,
          } satisfies GridColDef<EntryRow>,
        ]
      : []),
    {
      field: "hours",
      headerName: "Hours",
      type: "number",
      width: 110,
      sortingOrder: ["asc", "desc"],
      valueFormatter: (v: number) => hoursText(v),
      cellClassName: "mono",
    },
    {
      field: "note",
      headerName: "Note",
      flex: 1,
      minWidth: 220,
      sortable: false,
      renderCell: ({ row }: GridRenderCellParams<EntryRow>) =>
        row.note === null ? (
          <Typography component="span" variant="body2" color="text.disabled">
            No note
          </Typography>
        ) : (
          row.note
        ),
    },
    {
      field: "locked",
      headerName: "Status",
      width: 120,
      sortable: false,
      renderCell: ({ row }: GridRenderCellParams<EntryRow>) => (row.locked ? <LockedMark /> : null),
    },
  ];

  const title = everyone ? "Everyone’s entries" : "Your entries";
  return (
    <Box
      component="section"
      aria-labelledby="table-title"
      sx={{
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        overflow: "hidden",
      }}
    >
      <Box sx={{ px: { xs: 2, md: 2.5 }, py: 1.5, borderBottom: 1, borderColor: "divider" }}>
        <Typography component="h2" id="table-title" sx={{ fontSize: "1rem", fontWeight: 600 }}>
          {title}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {String(total)} {total === 1 ? "entry" : "entries"} · entries in a locked week can’t be
          added or changed
        </Typography>
      </Box>
      {mobile ? (
        <Box role="list" aria-labelledby="table-title">
          {rows.map((r) => (
            <Box
              role="listitem"
              key={r.id}
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr auto",
                gap: 0.5,
                px: 2,
                py: 1.5,
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <Typography sx={{ fontFamily: MONO, fontSize: 13 }}>
                {formatDay(r.entryDate)}
              </Typography>
              <Typography sx={{ fontFamily: MONO, fontSize: 13 }}>{hoursText(r.hours)}</Typography>
              <Typography variant="body2" sx={{ gridColumn: "1 / -1" }}>
                {everyone && <b>{r.userId} · </b>}
                {r.note ?? <span>No note</span>}
              </Typography>
              {r.locked && (
                <Box sx={{ gridColumn: "1 / -1" }}>
                  <LockedMark />
                </Box>
              )}
            </Box>
          ))}
          {rows.length === 0 && <EmptyEntries />}
        </Box>
      ) : (
        <DataGrid
          aria-labelledby="table-title"
          rows={rows}
          columns={columns}
          rowCount={total}
          loading={entries.isFetching}
          paginationMode="server"
          sortingMode="server"
          paginationModel={paging}
          onPaginationModelChange={setPaging}
          sortModel={sorting}
          onSortModelChange={(model) => {
            setSorting(model.length > 0 ? model : [{ field: "entryDate", sort: "desc" }]);
            setPaging((p) => ({ ...p, page: 0 }));
          }}
          pageSizeOptions={[10, 25, 50, 100]}
          disableColumnMenu
          disableRowSelectionOnClick
          disableVirtualization
          autoHeight
          slots={{ noRowsOverlay: EmptyEntries }}
          sx={{
            border: 0,
            "& .mono": { fontFamily: MONO, fontSize: 13 },
            "& .MuiDataGrid-columnHeaders": { bgcolor: "background.default" },
          }}
        />
      )}
      {mobile && total > paging.pageSize && (
        <Box
          sx={{ display: "flex", gap: 1, p: 1.5, justifyContent: "center", alignItems: "center" }}
        >
          <Button
            disabled={paging.page === 0}
            onClick={() => {
              setPaging((p) => ({ ...p, page: p.page - 1 }));
            }}
          >
            Previous page
          </Button>
          <Typography variant="caption">
            {String(paging.page * paging.pageSize + 1)}–
            {String(Math.min(total, (paging.page + 1) * paging.pageSize))} of {String(total)}
          </Typography>
          <Button
            disabled={(paging.page + 1) * paging.pageSize >= total}
            onClick={() => {
              setPaging((p) => ({ ...p, page: p.page + 1 }));
            }}
          >
            Next page
          </Button>
        </Box>
      )}
    </Box>
  );
}

function EmptyEntries() {
  return (
    <EmptyFrame
      title="No time entries yet"
      hint="Entries you record show here newest first, with your hours per day on a chart."
      action={
        <Button component={RouterLink} to="/record-time-entry" variant="contained">
          Record time entry
        </Button>
      }
    />
  );
}

/** The Mondays an Admin may lock: this week and the seven before it, newest first. */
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
      maxWidth="xs"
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
        <Alert severity="error" id="lock-warning" icon={false} sx={{ mt: 2 }}>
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
        <Chart from={from} to={today} everyone={everyone} />
        <EntriesTable everyone={everyone} />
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
