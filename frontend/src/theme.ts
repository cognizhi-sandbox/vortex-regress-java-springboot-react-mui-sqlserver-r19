import { createTheme } from "@mui/material/styles";

import tokens from "../../design/tokens.mui.json";

/**
 * The one MUI theme. Its colours, type and shape come from design/tokens.mui.json, so a design
 * system changes the look by replacing that file, not this one.
 */
export const theme = createTheme({
  palette: tokens.palette,
  typography: tokens.typography,
  shape: tokens.shape,
  components: {
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          margin: "6px 0 0",
          fontSize: "0.75rem",
          "&.Mui-error": { color: tokens.palette.error.dark, fontWeight: 500 },
        },
      },
    },
    MuiButton: { styleOverrides: { root: { textTransform: "none" } } },
    MuiCssBaseline: {
      styleOverrides: {
        ":focus-visible": {
          outline: `2px solid ${tokens.palette.primary.main}`,
          outlineOffset: 2,
        },
      },
    },
  },
});
