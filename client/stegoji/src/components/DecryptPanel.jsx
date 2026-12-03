import React, { useState } from "react";
import { Button, TextField } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import LockOpenIcon from "@material-ui/icons/LockOpen";
import { decrypt } from "../crypto/stegoji";
import { toErrorMessage } from "../crypto/errors";
import { OutputBlock } from "./OutputBlock";
import { PasswordField } from "./PasswordField";
import { TerminalPanel } from "./TerminalPanel";

const useStyles = makeStyles((theme) => ({
  form: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
  },
  error: {
    margin: 0,
    color: theme.palette.error.main,
  },
}));

export const DecryptPanel = () => {
  const classes = useStyles();
  const [emojis, setEmojis] = useState("");
  const [password, setPassword] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const canSubmit = emojis.trim() && password && !isSending;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setIsSending(true);
    setError("");
    setOutput("");
    try {
      setOutput(await decrypt(emojis, password));
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <TerminalPanel title="~/decrypt">
      <form className={classes.form} onSubmit={handleSubmit} noValidate autoComplete="off">
        <TextField
          label="Encrypted emojis"
          variant="outlined"
          multiline
          minRows={3}
          fullWidth
          value={emojis}
          onChange={(event) => setEmojis(event.target.value)}
        />
        <PasswordField value={password} onChange={(event) => setPassword(event.target.value)} />
        <Button
          type="submit"
          variant="contained"
          color="primary"
          size="large"
          startIcon={<LockOpenIcon />}
          disabled={!canSubmit}
        >
          {isSending ? "Decrypting…" : "Decrypt"}
        </Button>
        {error && (
          <p className={classes.error} role="alert">
            ! {error}
          </p>
        )}
      </form>
      <div aria-live="polite">
        {output && <OutputBlock text={output} meta="decrypted" copyLabel="Copy text" />}
      </div>
    </TerminalPanel>
  );
};
