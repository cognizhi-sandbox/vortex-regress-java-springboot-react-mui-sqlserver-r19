import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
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
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link as RouterLink } from "react-router";

import { EmptyFrame } from "../components/EmptyFrame";
import { ErrorFrame } from "../components/ErrorFrame";
import { LoadingFrame } from "../components/LoadingFrame";
import {
  addDays,
  type EntryRow,
  fetchDailyTotals,
  fetchEntries,
  formatDay,
  retryOnlyAfter401,
} from "../lib/review";

const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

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

export function Chart({ from, to, everyone }: { from: string; to: string; everyone: boolean }) {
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

export function EntriesTable({ everyone }: { everyone: boolean }) {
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
