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
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { type Resolver, useForm, useWatch } from "react-hook-form";
import { Link as RouterLink } from "react-router";

import { RequireSignIn } from "../auth/RequireSignIn";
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

function Check() {
  return (
    <SvgIcon fontSize="small" color="primary" sx={{ flex: "none", mt: 0.25 }}>
      <path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth={2} />
    </SvgIcon>
  );
}

function Label({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) {
  return (
    <Typography
      component="label"
      htmlFor={htmlFor}
      sx={{ display: "block", mb: 0.75, fontSize: 12, fontWeight: 600 }}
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
    formState: { errors },
  } = useForm<EntryForm>({ resolver, defaultValues: EMPTY });
  const save = useMutation({
    mutationFn: saveEntry,
    onSuccess: (entry) => {
      setSaved(entry);
      reset(EMPTY);
    },
  });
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
        p: 3,
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
      }}
    >
      {saved !== null && (
        <Alert
          severity="success"
          sx={{ mb: 2.5 }}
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
            <Box component="dd" sx={{ m: 0 }}>
              {saved.date}
            </Box>
            <Box component="dt" sx={{ color: "text.secondary" }}>
              Hours
            </Box>
            <Box component="dd" sx={{ m: 0 }}>
              {saved.hours.toFixed(2)} hours
            </Box>
            <Box component="dt" sx={{ color: "text.secondary" }}>
              Note
            </Box>
            <Box component="dd" sx={{ m: 0 }}>
              {saved.note ?? "—"}
            </Box>
          </Box>
          <Typography sx={{ mt: 1 }}>
            The form is clear for your next entry.{" "}
            <Link component={RouterLink} to="/review-entries">
              See it in Review entries
            </Link>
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
          gap: { xs: 2, md: "16px 24px" },
        }}
      >
        <Box>
          <Label htmlFor="f-date">Date</Label>
          <TextField
            id="f-date"
            type="date"
            fullWidth
            hiddenLabel
            slotProps={{
              htmlInput: { max: today, "aria-describedby": "date-help" },
            }}
            error={errors.date !== undefined}
            {...register("date")}
          />
          <FormHelperText id="date-help" error={errors.date !== undefined}>
            {errors.date?.message ?? "Today or earlier"}
          </FormHelperText>
        </Box>
        <Box>
          <Label htmlFor="f-hours">Hours</Label>
          <TextField
            id="f-hours"
            type="number"
            fullWidth
            hiddenLabel
            placeholder="e.g. 7.5"
            slotProps={{
              htmlInput: { min: 0.25, max: 24, step: 0.25, inputMode: "decimal" },
              input: { endAdornment: <InputAdornment position="end">hours</InputAdornment> },
            }}
            error={errors.hours !== undefined}
            {...register("hours")}
          />
          <FormHelperText error={errors.hours !== undefined}>
            {errors.hours?.message ?? "More than 0, up to 24"}
          </FormHelperText>
        </Box>
        <Box sx={{ gridColumn: "1 / -1" }}>
          <Label htmlFor="f-note">
            Note{" "}
            <Box component="span" sx={{ fontWeight: 400, color: "text.secondary" }}>
              (optional)
            </Box>
          </Label>
          <TextField
            id="f-note"
            multiline
            minRows={4}
            fullWidth
            hiddenLabel
            placeholder="What did you work on?"
            error={errors.note !== undefined}
            {...register("note")}
          />
          <Box sx={{ display: "flex", gap: 1.5 }}>
            <FormHelperText error={errors.note !== undefined}>
              {errors.note?.message ?? "A few words on what you worked on."}
            </FormHelperText>
            <FormHelperText
              aria-live="polite"
              error={noteLength > NOTE_LIMIT}
              sx={{ ml: "auto", fontFamily: "monospace" }}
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
          mt: 3,
          pt: 2,
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Button type="submit" variant="contained" disabled={save.isPending} sx={{ minWidth: 96 }}>
          {save.isPending ? "Saving…" : "Save"}
        </Button>
        <Typography variant="caption" color="text.secondary">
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

/** The entry form: Date, Hours and an optional Note, saved to POST /api/entries. */
export function RecordTimeEntryPage() {
  return (
    <Container maxWidth="lg" disableGutters sx={{ px: { xs: 2, md: 4 }, py: 3 }}>
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h1" id="record-heading" sx={{ fontSize: "1.5rem" }}>
            Record time entry
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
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
          <Box
            component="section"
            aria-labelledby="rules-heading"
            sx={{
              px: 2.5,
              py: 2,
              bgcolor: "background.paper",
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
            }}
          >
            <Typography
              component="h2"
              id="rules-heading"
              sx={{ fontSize: 14, fontWeight: 600, mb: 1 }}
            >
              What you can record
            </Typography>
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
          </Box>
        </Box>
      </RequireSignIn>
    </Container>
  );
}
