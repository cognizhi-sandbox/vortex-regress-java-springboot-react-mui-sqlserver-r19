import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";

/** The shared frame a page shows while its data loads. */
export function LoadingFrame({ label = "Loading" }: { label?: string }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
      <CircularProgress aria-label={label} />
    </Box>
  );
}
