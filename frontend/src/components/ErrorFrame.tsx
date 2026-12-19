import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";

/** The shared frame a page shows when its data could not be loaded; Retry re-runs the load. */
export function ErrorFrame({
  message = "Something went wrong on our side. Try again in a moment.",
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <Box
      data-testid="error-frame"
      role="alert"
      sx={{
        bgcolor: "background.paper",
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        p: 6,
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1,
      }}
    >
      <Typography variant="h2" component="h2" sx={{ fontSize: "1.125rem", color: "error.main" }}>
        This page couldn’t be loaded
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 480 }}>
        {message}
      </Typography>
      <Button variant="contained" onClick={onRetry} sx={{ mt: 2 }}>
        Retry
      </Button>
    </Box>
  );
}
