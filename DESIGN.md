# Design

The frontend uses MUI for every component. Its look comes from one file, `design/tokens.mui.json`:
the palette, type and shape that `frontend/src/theme.ts` turns into the MUI theme. A design system
changes the look by replacing that file, not the components.

- Never write a colour, a font size or a radius in a component: use the theme (`color="primary"`,
  `variant="h2"`, `sx={{ borderRadius: 1 }}`).
- Lists of records use MUI X Data Grid; charts use MUI X Charts.
- Forms use React Hook Form with a Zod schema.

## Application shell

Every page renders inside one shell (`frontend/src/components/AppShell.tsx`): a header, a permanent
240px navigation rail on the left (a temporary drawer on narrow screens), the content area and a
footer, as the `header`, `nav`, `main` and `footer` landmarks. The rail is the only menu: a link to
the landing page and one entry per primary area, the current page highlighted with the brand colour.
Sign in and sign out stay in the header. A page opens with its title, a one-line description and its
main action on the right.

- Shared state frames (`EmptyFrame`, `ErrorFrame` with a Retry button, `LoadingFrame`) are reused by
  every page; a page never draws its own.
- Keyboard focus shows a 2px ring, set in the theme.
- Pages meet WCAG 2.2 AA.
- Mockups for this shell: `artifacts/CGNZ96-S-0001/design/`.
