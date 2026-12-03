import React from "react";
import { makeStyles } from "@material-ui/core/styles";
import { NEON, NEON_DIM } from "../theme";
import { CopyButton } from "./CopyButton";

const useStyles = makeStyles((theme) => ({
  block: {
    borderLeft: `2px solid ${NEON}`,
    backgroundColor: "rgba(0, 255, 156, 0.04)",
    padding: theme.spacing(1.5, 1.5, 0.5, 1.5),
  },
  content: {
    margin: 0,
    fontSize: 18,
    lineHeight: 1.6,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
  footer: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: theme.spacing(0.5),
    color: NEON_DIM,
    fontSize: 12,
  },
}));

export const OutputBlock = ({ text, meta, copyLabel }) => {
  const classes = useStyles();
  return (
    <div className={classes.block}>
      <p className={classes.content} dir="auto">
        {text}
      </p>
      <div className={classes.footer}>
        <span>{meta}</span>
        <CopyButton text={text} label={copyLabel} />
      </div>
    </div>
  );
};
