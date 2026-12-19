import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Container from "@mui/material/Container";
import FormHelperText from "@mui/material/FormHelperText";
import InputAdornment from "@mui/material/InputAdornment";
import Link from "@mui/material/Link";
import SvgIcon from "@mui/material/SvgIcon";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { type Resolver, useForm, useWatch } from "react-hook-form";
import { Link as RouterLink } from "react-router";

import { RequireSignIn } from "../auth/RequireSignIn";
import { theme } from "../theme";
import { type Entry, type EntryForm, entryFormSchema, saveEntry, todayIso } from "../lib/entries";

const EMPTY: EntryForm = { date: "", hours: "", note: "" };

/** React Hook Form's resolver for the Zod schema: each field's first message. */
const resolver: Resolver<EntryForm> = (values) => {
  const parsed = entryFormSchema.safeParse(values);
  if (parsed.success) return { values: parsed.data, errors: {} };
  const errors: Record<string, { type: string; message: string }> = {};
  for (const issue of parsed.error.issues) {
    const name = String(issue.path[0]);
    errors[name] ??= { type: issue.code, message: issue.message };
  }
  return { values: {}, errors };
};

const NOTE_LIMIT = 500;
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";

/** "2026-12-18" as "Fri 18 Dec 2026". */
function formatDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y ?? 0, (m ?? 1) - 1, d ?? 1)
    .toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    })
    .replace(",", "");
}

/** A field's message: an alert icon and the text, as the mockup's errors show. */
function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <Box component="span" sx={{ display: "flex", gap: 0.75, alignItems: "flex-start" }}>
      <SvgIcon sx={{ width: 16, height: 16, flex: "none", mt: "1px" }}>
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth={2.2} />
        <path
          d="M12 7.5v5M12 16h.01"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      </SvgIcon>
      <span>{children}</span>
    </Box>
  );
}

/** The short wording of each field's error in the summary above the form. */
const SUMMARY: Record<keyof EntryForm, string> = {
  date: "Date can’t be in the future",
  hours: "Hours must be more than 0 and at most 24",
  note: "Note is over 500 characters",
};
const FIELD_ID: Record<keyof EntryForm, string> = {
  date: "f-date",
  hours: "f-hours",
  note: "f-note",
};

function Check() {
  return (
    <SvgIcon color="primary" sx={{ flex: "none", mt: 0.25, width: 18, height: 18 }}>
      <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth={2} />
    </SvgIcon>
  );
}

function Label({
  htmlFor,
  invalid = false,
  children,
}: {
  htmlFor: string;
  invalid?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Typography
      component="label"
      htmlFor={htmlFor}
      sx={{
        display: "block",
        mb: 0.75,
        fontSize: 12,
        fontWeight: 600,
        color: invalid ? "error.dark" : "text.primary",
      }}
    >
      {children}
    </Typography>
  );
}

function EntryFormCard() {
  const [saved, setSaved] = useState<Entry | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, submitCount },
  } = useForm<EntryForm>({ resolver, defaultValues: EMPTY });
  const save = useMutation({
    mutationFn: saveEntry,
    onSuccess: (entry) => {
      setSaved(entry);
      reset(EMPTY);
    },
  });
  const fields: (keyof EntryForm)[] = ["date", "hours", "note"];
  const invalid = fields.filter((name) => errors[name] !== undefined);
  const noteLength = useWatch({ control, name: "note" }).length;
  const [today] = useState(todayIso);

  return (
    <Box
      component="form"
      noValidate
      aria-labelledby="record-heading"
      onSubmit={(e) => {
        setSaved(null);
        void handleSubmit((values) => {
          save.mutate(values);
        })(e);
      }}
      sx={{
        p: { md: 3 },
        bgcolor: { md: "background.paper" },
        border: { md: 1 },
        borderColor: "divider",
        borderRadius: 1,
      }}
    >
      {saved !== null && (
        <Alert
          severity="success"
          closeText="Dismiss confirmation"
          sx={{
            mb: 2.5,
            bgcolor: "success.light",
            color: "success.dark",
            "& .MuiAlert-message": { flex: 1 },
          }}
          onClose={() => {
            setSaved(null);
          }}
        >
          <Typography component="h2" sx={{ fontSize: 14, fontWeight: 600 }}>
            Entry saved
          </Typography>
          <Box
            component="dl"
            sx={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 16px", mt: 1, m: 0 }}
          >
            <Box component="dt" sx={{ color: "text.secondary" }}>
              Date
            </Box>
            <Box
              component="dd"
              sx={{ m: 0, fontFamily: MONO, fontSize: 13, color: "text.primary" }}
            >
              {formatDay(saved.date)}
            </Box>
            <Box component="dt" sx={{ color: "text.secondary" }}>
              Hours
            </Box>
            <Box
              component="dd"
              sx={{ m: 0, fontFamily: MONO, fontSize: 13, color: "text.primary" }}
            >
              {saved.hours.toFixed(2)} hours
            </Box>
            <Box component="dt" sx={{ color: "text.secondary" }}>
              Note
            </Box>
            <Box component="dd" sx={{ m: 0, color: "text.primary" }}>
              {saved.note ?? "—"}
            </Box>
          </Box>
          <Typography variant="body2" sx={{ mt: 1, color: "text.primary" }}>
            The form is clear for your next entry.{" "}
            <Link component={RouterLink} to="/review-entries" sx={{ fontWeight: 600 }}>
              See it in Review entries
            </Link>
          </Typography>
        </Alert>
      )}
      {submitCount > 0 && invalid.length > 0 && (
        <Alert
          severity="error"
          role="alert"
          sx={{
            mb: 2.5,
            bgcolor: "error.light",
            color: "error.dark",
            "& .MuiAlert-message": { flex: 1 },
          }}
        >
          <Typography component="h2" sx={{ fontSize: 14, fontWeight: 600 }}>
            Fix {String(invalid.length)} {invalid.length === 1 ? "thing" : "things"} before saving
          </Typography>
          <Box component="ul" sx={{ m: 0, mt: 0.5, pl: 2.25 }}>
            {invalid.map((name) => (
              <li key={name}>
                <Link
                  href={`#${FIELD_ID[name]}`}
                  color="inherit"
                  sx={{ fontWeight: 600 }}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(FIELD_ID[name])?.focus();
                  }}
                >
                  {SUMMARY[name]}
                </Link>
              </li>
            ))}
          </Box>
          <Typography variant="body2" sx={{ mt: 0.75, color: "text.primary" }}>
            Nothing has been saved.
          </Typography>
        </Alert>
      )}
      {save.isError && (
        <Alert severity="error" sx={{ mb: 2.5 }}>
          Your entry could not be saved. Try again.
        </Alert>
      )}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: { xs: 2.5, md: "16px 24px" },
        }}
      >
        <Box>
          <Label htmlFor="f-date" invalid={errors.date !== undefined}>
            Date
          </Label>
          <TextField
            id="f-date"
            type="date"
            fullWidth
            hiddenLabel
            size="small"
            slotProps={{
              htmlInput: { max: today, "aria-describedby": "date-help" },
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SvgIcon fontSize="small" sx={{ color: "text.secondary" }}>
                      <rect
                        x="3.5"
                        y="5"
                        width="17"
                        height="15"
                        rx="2"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                      />
                      <path
                        d="M3.5 10h17M8 3v4M16 3v4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.8}
                        strokeLinecap="round"
                      />
                    </SvgIcon>
                  </InputAdornment>
                ),
              },
            }}
            error={errors.date !== undefined}
            {...register("date")}
          />
          <FormHelperText id="date-help" error={errors.date !== undefined}>
            {errors.date ? <FieldError>{errors.date.message}</FieldError> : "Today or earlier"}
          </FormHelperText>
        </Box>
        <Box>
          <Label htmlFor="f-hours" invalid={errors.hours !== undefined}>
            Hours
          </Label>
          <TextField
            id="f-hours"
            type="number"
            fullWidth
            hiddenLabel
            size="small"
            placeholder="e.g. 7.5"
            slotProps={{
              htmlInput: { min: 0.25, max: 24, step: 0.25, inputMode: "decimal" },
              input: { endAdornment: <InputAdornment position="end">hours</InputAdornment> },
            }}
            error={errors.hours !== undefined}
            {...register("hours")}
          />
          <FormHelperText error={errors.hours !== undefined}>
            {errors.hours ? (
              <FieldError>{errors.hours.message}</FieldError>
            ) : (
              "More than 0, up to 24"
            )}
          </FormHelperText>
        </Box>
        <Box sx={{ gridColumn: "1 / -1" }}>
          <Label htmlFor="f-note" invalid={errors.note !== undefined}>
            Note{" "}
            <Box component="span" sx={{ fontWeight: 400, color: "text.secondary" }}>
              (optional)
            </Box>
          </Label>
          <TextField
            id="f-note"
            multiline
            minRows={5}
            fullWidth
            hiddenLabel
            placeholder="What did you work on?"
            error={errors.note !== undefined}
            {...register("note")}
          />
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <FormHelperText error={errors.note !== undefined}>
              {errors.note ? (
                <FieldError>{errors.note.message}</FieldError>
              ) : (
                "A few words on what you worked on."
              )}
            </FormHelperText>
            <FormHelperText
              aria-live="polite"
              error={noteLength > NOTE_LIMIT}
              sx={{ ml: "auto", fontFamily: MONO, fontWeight: noteLength > NOTE_LIMIT ? 600 : 400 }}
            >
              {String(noteLength)} / {String(NOTE_LIMIT)}
            </FormHelperText>
          </Box>
        </Box>
      </Box>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          mt: { xs: 2, md: 3 },
          pt: { md: 2 },
          borderTop: { md: 1 },
          borderColor: "divider",
          position: { xs: "sticky", md: "static" },
          bottom: 0,
          bgcolor: { xs: "background.paper", md: "transparent" },
          mx: { xs: -2, md: 0 },
          px: { xs: 2, md: 0 },
          py: { xs: 1.5, md: 0 },
          zIndex: 4,
          "& .MuiButton-root": { width: { xs: "100%", md: "auto" } },
        }}
      >
        <Button
          type="submit"
          variant="contained"
          disabled={save.isPending}
          sx={{ minWidth: 96, minHeight: { xs: 48, md: 0 } }}
        >
          {save.isPending ? "Saving…" : "Save"}
        </Button>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: { xs: "none", md: "block" } }}
        >
          Saved entries appear in Review entries straight away.
        </Typography>
      </Box>
    </Box>
  );
}

const RULES: { lead: string; rest: string }[] = [
  {
    lead: "Hours",
    rest: " more than 0 and at most 24, per entry. Quarter hours are fine, e.g. 7.25.",
  },
  { lead: "Date", rest: " today or earlier — not in the future." },
  {
    lead: "Note",
    rest: " optional, up to 500 characters. Extra spaces are tidied when it’s saved.",
  },
  { lead: "Several entries a day", rest: " are fine — save one per piece of work." },
  { lead: "Locked weeks", rest: " (Monday to Sunday) can’t take new entries." },
];

function Rules() {
  const wide = useMediaQuery(theme.breakpoints.up("md"));
  const list = (
    <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
      {RULES.map((r, i) => (
        <Box
          component="li"
          key={r.lead}
          sx={{
            display: "flex",
            gap: 1.25,
            py: 1,
            color: "text.secondary",
            borderTop: i === 0 ? 0 : 1,
            borderColor: "divider",
          }}
        >
          <Check />
          <span>
            <Box component="b" sx={{ color: "text.primary", fontWeight: 600 }}>
              {r.lead}
            </Box>
            {r.rest}
          </span>
        </Box>
      ))}
    </Box>
  );
  const card = {
    bgcolor: "background.paper",
    border: 1,
    borderColor: "divider",
    borderRadius: 1,
  };
  if (wide) {
    return (
      <Box component="section" aria-labelledby="rules-heading" sx={{ ...card, px: 2.5, py: 2 }}>
        <Typography component="h2" id="rules-heading" sx={{ fontSize: 14, fontWeight: 600, mb: 1 }}>
          What you can record
        </Typography>
        {list}
      </Box>
    );
  }
  return (
    <Box component="details" sx={{ ...card, px: 2, py: 1.5 }}>
      <Box component="summary" sx={{ fontWeight: 600, cursor: "pointer", minHeight: 24 }}>
        What you can record
      </Box>
      <Box sx={{ mt: 1 }}>{list}</Box>
    </Box>
  );
}

/** The entry form: Date, Hours and an optional Note, saved to POST /api/entries. */
export function RecordTimeEntryPage() {
  return (
    <Container
      maxWidth="lg"
      disableGutters
      sx={{ px: { xs: 2, md: 4 }, py: 3, typography: "body2", lineHeight: 1.5 }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, mb: 3 }}>
        <Box>
          <Typography
            variant="h1"
            id="record-heading"
            sx={{ fontSize: { xs: "1.375rem", md: "1.5rem" } }}
          >
            Record time entry
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Log the hours you worked on a date, with a short note.
          </Typography>
        </Box>
        <Button
          component={RouterLink}
          to="/review-entries"
          variant="outlined"
          sx={{ ml: "auto", display: { xs: "none", md: "inline-flex" } }}
        >
          Review entries
        </Button>
      </Box>
      <RequireSignIn>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 320px" },
            gap: 3,
            alignItems: "start",
          }}
        >
          <EntryFormCard />
          <Rules />
        </Box>
      </RequireSignIn>
    </Container>
  );
}
