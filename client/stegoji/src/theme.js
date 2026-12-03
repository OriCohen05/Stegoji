import { createTheme } from "@material-ui/core/styles";

export const NEON = "#00ff9c";
export const NEON_DIM = "rgba(0, 255, 156, 0.35)";
export const NEON_FAINT = "rgba(0, 255, 156, 0.08)";
export const MAGENTA = "#ff2bd6";

export const MONO_FONT = [
  '"JetBrains Mono"',
  '"Fira Code"',
  '"Cascadia Code"',
  "Menlo",
  "Consolas",
  '"Courier New"',
  "monospace",
].join(",");

const theme = createTheme({
  palette: {
    type: "dark",
    primary: { main: NEON, contrastText: "#03130c" },
    secondary: { main: MAGENTA },
    error: { main: "#ff4d6d" },
    background: { default: "#05070d", paper: "#0a0f1a" },
    text: { primary: "#d7ffe9", secondary: "rgba(215, 255, 233, 0.6)" },
  },
  typography: {
    fontFamily: MONO_FONT,
    button: { letterSpacing: "0.12em", fontWeight: 700 },
  },
  shape: { borderRadius: 2 },
  overrides: {
    MuiCssBaseline: {
      "@global": {
        body: {
          minHeight: "100vh",
          backgroundColor: "#05070d",
          backgroundImage: [
            `radial-gradient(circle at 20% 0%, rgba(0, 255, 156, 0.12), transparent 45%)`,
            `radial-gradient(circle at 90% 100%, rgba(255, 43, 214, 0.10), transparent 40%)`,
            `linear-gradient(rgba(0, 255, 156, 0.04) 1px, transparent 1px)`,
            `linear-gradient(90deg, rgba(0, 255, 156, 0.04) 1px, transparent 1px)`,
          ].join(","),
          backgroundSize: "auto, auto, 32px 32px, 32px 32px",
          backgroundAttachment: "fixed",
        },
        "::selection": { background: NEON, color: "#03130c" },
      },
    },
    MuiOutlinedInput: {
      root: {
        backgroundColor: "rgba(0, 0, 0, 0.35)",
        "& $notchedOutline": { borderColor: NEON_DIM },
        "&:hover $notchedOutline": { borderColor: NEON },
        "&$focused $notchedOutline": {
          borderColor: NEON,
          boxShadow: `0 0 12px ${NEON_DIM}`,
        },
      },
    },
    MuiButton: {
      containedPrimary: {
        boxShadow: `0 0 16px ${NEON_DIM}`,
        "&:hover": { boxShadow: `0 0 24px ${NEON}` },
      },
    },
  },
});

export default theme;
