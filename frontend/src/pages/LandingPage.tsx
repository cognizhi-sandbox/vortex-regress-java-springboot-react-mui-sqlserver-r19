import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import { Link } from "react-router";

import { primaryAreas } from "../components/AppShell";

/** The public front page: what the product is and a card for each primary area. */
export function LandingPage() {
  return (
    <Container maxWidth="lg" disableGutters sx={{ px: { xs: 2, md: 4 }, py: 3 }}>
      <Typography variant="h1" sx={{ fontSize: "1.5rem" }}>
        Time entries
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
        Record the hours you work and review them by day.
      </Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: { xs: 1.5, md: 3 },
        }}
      >
        {primaryAreas.map((area) => (
          <Box
            key={area.to}
            component={Link}
            to={area.to}
            sx={{
              display: "flex",
              flexDirection: "column",
              p: 2.5,
              minHeight: { md: 248 },
              bgcolor: "background.paper",
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              color: "text.primary",
              textDecoration: "none",
              "&:hover": { borderColor: "primary.main", boxShadow: 2 },
            }}
          >
            <Typography sx={{ fontSize: "1rem", fontWeight: 600 }}>{area.label}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {area.description}
            </Typography>
            <Typography
              variant="body2"
              sx={{ mt: "auto", pt: 2, color: "primary.main", fontWeight: 600 }}
              aria-hidden="true"
            >
              {area.label} →
            </Typography>
          </Box>
        ))}
      </Box>
    </Container>
  );
}
