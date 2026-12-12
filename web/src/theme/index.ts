import { MantineThemeOverride } from '@mantine/core';

// DPS: the plain (Flat) base of every ox_lib prompt: night colours, pill corners, Roboto.
// In game, looks.css lays the DPS look (version 2) over these, so most of what a player sees
// is set there. To change the look, change looks.css. Change this file only for the base.
export const dps = {
  panel: '#0e1a2b',
  row: '#1b2e45',
  line: '#2b4057',
  text: '#f2ead9',
  quiet: '#a8b8c9',
  // The one thing you press. Never a fill, a border or a heading.
  action: '#ff7a45',
  good: '#4ec9b0',
  bad: '#ff5a5a',
  warn: '#ffb088',
  // Corner of a panel, and of anything that should read as a full pill.
  panelRadius: 22,
  pill: 99,
  shadow: '0 2px 10px rgba(0, 0, 0, 0.35)',
};

export const theme: MantineThemeOverride = {
  colorScheme: 'dark',
  fontFamily: 'Roboto',
  primaryColor: 'dps',
  primaryShade: 6,
  colors: {
    // Shade 6 is the action orange.
    dps: ['#fff1ea', '#ffe0d0', '#ffc8ad', '#ffb088', '#ff9566', '#ff8754', '#ff7a45', '#e5683a', '#c2552d', '#99421f'],
    // 0 is the text, 2 the quiet text, 4 the line, 5 the row, 6 the panel.
    dark: ['#f2ead9', '#dfdcd3', '#a8b8c9', '#6f8298', '#2b4057', '#1b2e45', '#0e1a2b', '#0b1524', '#08101c', '#050b14'],
  },
  radius: { xs: 12, sm: 22, md: 22, lg: 22, xl: 99 },
  defaultRadius: 'lg',
  shadows: { sm: dps.shadow },
  components: {
    // Two kinds of button. "default" is quiet, on the row colour. "light" is the one action,
    // in orange. A screen has at most one of those.
    Button: {
      styles: (_theme: unknown, params: { variant?: string }) => ({
        root: {
          border: 'none',
          fontWeight: 700,
          ...(params.variant === 'light'
            ? {
                backgroundColor: dps.action,
                color: dps.panel,
                '&:hover': { backgroundColor: dps.warn },
              }
            : params.variant === 'default'
            ? {
                backgroundColor: dps.row,
                color: dps.text,
                '&:hover': { backgroundColor: dps.line },
                '&:disabled, &[data-disabled]': { backgroundColor: dps.row, color: dps.quiet, opacity: 0.6 },
              }
            : {}),
        },
      }),
    },
    // The input box and the confirm box: one panel, the title in a pill chip.
    Modal: {
      styles: {
        modal: {
          backgroundColor: dps.panel,
          borderRadius: dps.panelRadius,
          padding: '14px !important',
          boxShadow: dps.shadow,
        },
        header: {
          marginBottom: 12,
          marginRight: 0,
        },
        title: {
          width: 'fit-content',
          padding: '3px 14px',
          borderRadius: dps.pill,
          backgroundColor: dps.row,
          color: dps.text,
          fontWeight: 700,
          fontSize: 14,
          lineHeight: 1.5,
          '& p, & h1, & h2, & h3': { margin: 0, fontSize: 14, fontWeight: 700, lineHeight: 1.5 },
        },
      },
    },
    // A field is a pill with a thin line border.
    Input: {
      styles: {
        input: {
          backgroundColor: 'transparent',
          border: `1.5px solid ${dps.line}`,
          borderRadius: dps.pill,
          color: dps.text,
          '&:focus, &:focus-within': { borderColor: dps.quiet },
          '&::placeholder': { color: dps.quiet },
        },
      },
    },
    Textarea: {
      styles: { input: { borderRadius: 16 } },
    },
    InputWrapper: {
      styles: {
        label: { color: dps.quiet, fontWeight: 500, marginLeft: 6, marginBottom: 4 },
        description: { color: dps.quiet, marginLeft: 6 },
      },
    },
  },
};
