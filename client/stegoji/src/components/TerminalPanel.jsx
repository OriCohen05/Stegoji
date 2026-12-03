import React from "react";
import { makeStyles } from "@material-ui/core/styles";
import { MAGENTA, NEON, NEON_DIM, NEON_FAINT } from "../theme";

const useStyles = makeStyles((theme) => ({
  panel: {
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    border: `1px solid ${NEON_DIM}`,
    backgroundColor: "rgba(10, 15, 26, 0.85)",
    backdropFilter: "blur(6px)",
    boxShadow: `0 0 32px ${NEON_FAINT}, inset 0 0 48px rgba(0, 0, 0, 0.5)`,
  },
  bar: {
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1),
    padding: theme.spacing(1, 1.5),
    borderBottom: `1px solid ${NEON_DIM}`,
    backgroundColor: "rgba(0, 255, 156, 0.05)",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
  },
  title: {
    marginLeft: theme.spacing(1),
    fontSize: 13,
    color: NEON,
    letterSpacing: "0.08em",
  },
  body: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
    flex: 1,
    minHeight: 0,
    padding: theme.spacing(2.5),
  },
}));

export const TerminalPanel = ({ title, children }) => {
  const classes = useStyles();
  return (
    <section className={classes.panel} aria-label={title}>
      <header className={classes.bar}>
        <span className={classes.dot} style={{ backgroundColor: "#ff4d6d" }} />
        <span className={classes.dot} style={{ backgroundColor: "#ffd166" }} />
        <span className={classes.dot} style={{ backgroundColor: NEON }} />
        <span className={classes.title}>
          <span style={{ color: MAGENTA }}>root@stegoji</span>:{title}$
        </span>
      </header>
      <div className={classes.body}>{children}</div>
    </section>
  );
};
