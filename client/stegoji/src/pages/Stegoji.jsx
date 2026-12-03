import React, { useState } from "react";
import { Tab, Tabs } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import LockIcon from "@material-ui/icons/Lock";
import BugReportIcon from "@material-ui/icons/BugReport";
import { CrackPanel } from "../components/CrackPanel";
import { DecryptPanel } from "../components/DecryptPanel";
import EncryptPanel from "../components/EncryptPanel";
import { MAGENTA, NEON, NEON_DIM } from "../theme";

const useStyles = makeStyles((theme) => ({
  page: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(3),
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
  tabs: {
    borderBottom: `1px solid ${NEON_DIM}`,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
    gap: theme.spacing(3),
    alignItems: "stretch",
  },
  crackWrap: {
    maxWidth: 640,
    width: "100%",
    margin: "0 auto",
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
  const [tab, setTab] = useState(0);

  return (
    <main className={classes.page}>
      <header className={classes.header}>
        <h1 className={classes.logo}>STEGOJI</h1>
        <p className={classes.tagline}>{"// hide your words in plain emoji"}</p>
      </header>

      <Tabs
        className={classes.tabs}
        value={tab}
        onChange={(_event, value) => setTab(value)}
        indicatorColor="primary"
        textColor="primary"
        variant="fullWidth"
      >
        <Tab icon={<LockIcon />} label="encrypt / decrypt" />
        <Tab icon={<BugReportIcon />} label="crack" />
      </Tabs>

      {tab === 0 ? (
        <div className={classes.grid}>
          <EncryptPanel />
          <DecryptPanel />
        </div>
      ) : (
        <div className={classes.crackWrap}>
          <CrackPanel />
        </div>
      )}

      <footer className={classes.footer}>
        AES-256-GCM · scrypt key derivation · 256-emoji alphabet · runs entirely in your browser
      </footer>
    </main>
  );
};

export default Stegoji;
