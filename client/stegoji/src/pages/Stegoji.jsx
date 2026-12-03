import React from "react";
import { makeStyles } from "@material-ui/core/styles";
import { DecryptPanel } from "../components/DecryptPanel";
import EncryptPanel from "../components/EncryptPanel";
import { MAGENTA, NEON, NEON_DIM } from "../theme";

const useStyles = makeStyles((theme) => ({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(4),
    maxWidth: 1200,
    minHeight: "100vh",
    margin: "0 auto",
    padding: theme.spacing(5, 3),
  },
  header: {
    textAlign: "center",
  },
  logo: {
    margin: 0,
    fontSize: "clamp(2.5rem, 7vw, 4.5rem)",
    fontWeight: 800,
    letterSpacing: "0.2em",
    color: NEON,
    textShadow: `0 0 8px ${NEON}, 0 0 28px ${NEON_DIM}, 3px 0 ${MAGENTA}`,
    animation: "stegoji-flicker 6s infinite",
  },
  tagline: {
    margin: theme.spacing(1, 0, 0),
    color: theme.palette.text.secondary,
    letterSpacing: "0.1em",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    gap: theme.spacing(3),
    alignItems: "stretch",
  },
  footer: {
    marginTop: "auto",
    textAlign: "center",
    fontSize: 12,
    color: theme.palette.text.secondary,
  },
}));

const Stegoji = () => {
  const classes = useStyles();
  return (
    <main className={classes.page}>
      <header className={classes.header}>
        <h1 className={classes.logo}>STEGOJI</h1>
        <p className={classes.tagline}>{"// hide your words in plain emoji"}</p>
      </header>
      <div className={classes.grid}>
        <EncryptPanel />
        <DecryptPanel />
      </div>
      <footer className={classes.footer}>AES-256-GCM · scrypt key derivation · 256-emoji alphabet</footer>
    </main>
  );
};

export default Stegoji;
