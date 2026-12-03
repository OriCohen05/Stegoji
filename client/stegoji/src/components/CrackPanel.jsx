import React, { useRef, useState } from "react";
import {
  Button,
  Checkbox,
  FormControlLabel,
  LinearProgress,
  TextField,
} from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import BugReportIcon from "@material-ui/icons/BugReport";
import { COMMON_PASSWORDS, crackPassword, parseWordlist } from "../crypto/crack";
import { toErrorMessage } from "../crypto/errors";
import { MAGENTA, NEON } from "../theme";
import { OutputBlock } from "./OutputBlock";
import { TerminalPanel } from "./TerminalPanel";

const useStyles = makeStyles((theme) => ({
  intro: {
    margin: 0,
    padding: theme.spacing(1.5),
    borderLeft: `2px solid ${MAGENTA}`,
    backgroundColor: "rgba(255, 43, 214, 0.06)",
    fontSize: 13,
    lineHeight: 1.6,
    color: theme.palette.text.secondary,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
  },
  row: {
    display: "flex",
    gap: theme.spacing(1),
    flexWrap: "wrap",
  },
  progressWrap: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(0.5),
  },
  progressMeta: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 12,
    color: theme.palette.text.secondary,
  },
  bar: {
    height: 6,
    backgroundColor: "rgba(0, 255, 156, 0.12)",
  },
  barValue: {
    backgroundColor: NEON,
  },
  found: {
    margin: 0,
    color: NEON,
  },
  missed: {
    margin: 0,
    color: theme.palette.text.secondary,
  },
  error: {
    margin: 0,
    color: theme.palette.error.main,
  },
}));

const RUN_HINT = "Each guess runs scrypt, so the attack is deliberately slow — a few tries a second.";

export const CrackPanel = () => {
  const classes = useStyles();
  const [emojis, setEmojis] = useState("");
  const [useCommon, setUseCommon] = useState(true);
  const [wordlist, setWordlist] = useState("");
  const [progress, setProgress] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const controller = useRef(null);

  const candidates = () => {
    const custom = parseWordlist(wordlist);
    const combined = useCommon ? [...COMMON_PASSWORDS, ...custom] : custom;
    return [...new Set(combined)];
  };

  const stop = () => controller.current?.abort();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const passwords = candidates();
    if (!emojis.trim() || passwords.length === 0 || isRunning) {
      return;
    }

    controller.current = new AbortController();
    setIsRunning(true);
    setError("");
    setResult(null);
    setProgress({ done: 0, total: passwords.length });

    try {
      const outcome = await crackPassword(emojis, passwords, {
        signal: controller.current.signal,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      setResult(outcome);
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsRunning(false);
    }
  };

  const percent = progress && progress.total ? (progress.done / progress.total) * 100 : 0;

  return (
    <TerminalPanel title="~/crack">
      <p className={classes.intro}>
        A captured Stegoji message carries its own salt, so anyone can guess passwords against it
        offline. This dictionary attack shows why the whole thing rests on password strength: a
        common password falls in seconds, a strong one never shows up on the list.
      </p>
      <form className={classes.form} onSubmit={handleSubmit} noValidate autoComplete="off">
        <TextField
          label="Captured emojis"
          variant="outlined"
          multiline
          minRows={3}
          fullWidth
          value={emojis}
          onChange={(event) => setEmojis(event.target.value)}
        />
        <FormControlLabel
          control={
            <Checkbox
              checked={useCommon}
              onChange={(event) => setUseCommon(event.target.checked)}
              style={{ color: NEON }}
            />
          }
          label={`Include ${COMMON_PASSWORDS.length} common passwords`}
        />
        <TextField
          label="Extra passwords to try (one per line)"
          variant="outlined"
          multiline
          minRows={2}
          fullWidth
          value={wordlist}
          onChange={(event) => setWordlist(event.target.value)}
        />
        <div className={classes.row}>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            startIcon={<BugReportIcon />}
            disabled={isRunning || !emojis.trim()}
          >
            {isRunning ? "Cracking…" : "Run attack"}
          </Button>
          {isRunning && (
            <Button variant="outlined" color="secondary" onClick={stop}>
              Stop
            </Button>
          )}
        </div>
      </form>

      {progress && (
        <div className={classes.progressWrap}>
          <LinearProgress
            variant="determinate"
            value={percent}
            classes={{ root: classes.bar, bar: classes.barValue }}
          />
          <div className={classes.progressMeta}>
            <span>
              {progress.done} / {progress.total} tried
            </span>
            <span>{RUN_HINT}</span>
          </div>
        </div>
      )}

      {error && (
        <p className={classes.error} role="alert">
          ! {error}
        </p>
      )}

      {result?.status === "found" && (
        <>
          <p className={classes.found}>
            Password found: <strong>{result.password}</strong> (after {result.tried} tries)
          </p>
          <OutputBlock text={result.message} meta="recovered message" copyLabel="Copy text" />
        </>
      )}
      {result?.status === "exhausted" && (
        <p className={classes.missed}>
          Not found. Tried {result.tried} passwords — this one was strong enough.
        </p>
      )}
      {result?.status === "cancelled" && (
        <p className={classes.missed}>Stopped after {result.tried} tries.</p>
      )}
      {result?.status === "invalid" && <p className={classes.error}>! {result.reason}</p>}
    </TerminalPanel>
  );
};
