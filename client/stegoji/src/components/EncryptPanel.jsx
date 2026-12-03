import React, { useState } from "react";
import { connect } from "react-redux";
import { Button, TextField } from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import LockIcon from "@material-ui/icons/Lock";
import { appendData } from "../Service/actions";
import { encrypt, MIN_PASSWORD_LENGTH } from "../crypto/stegoji";
import { toErrorMessage } from "../crypto/errors";
import { NEON } from "../theme";
import { OutputBlock } from "./OutputBlock";
import { PasswordField } from "./PasswordField";
import { TerminalPanel } from "./TerminalPanel";

const timeFormat = new Intl.DateTimeFormat(undefined, { timeStyle: "medium" });

const useStyles = makeStyles((theme) => ({
  form: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(2),
  },
  history: {
    display: "flex",
    flexDirection: "column",
    gap: theme.spacing(1.5),
    flex: 1,
    minHeight: 120,
    overflowY: "auto",
  },
  empty: {
    color: "rgba(215, 255, 233, 0.45)",
  },
  cursor: {
    color: NEON,
    animation: "stegoji-blink 1s steps(1) infinite",
  },
  error: {
    margin: 0,
    color: theme.palette.error.main,
  },
}));

const EncryptPanel = ({ history, appendData }) => {
  const classes = useStyles();
  const [message, setMessage] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const passwordTooShort = password.length > 0 && password.length < MIN_PASSWORD_LENGTH;
  const canSubmit =
    message.trim() && password.length >= MIN_PASSWORD_LENGTH && !isSending;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setIsSending(true);
    setError("");
    try {
      appendData(await encrypt(message, password));
      setMessage("");
    } catch (err) {
      setError(toErrorMessage(err));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <TerminalPanel title="~/encrypt">
      <form className={classes.form} onSubmit={handleSubmit} noValidate autoComplete="off">
        <TextField
          label="Secret message"
          variant="outlined"
          multiline
          minRows={3}
          fullWidth
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          inputProps={{ dir: "auto" }}
        />
        <PasswordField
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          error={passwordTooShort}
          helperText={`At least ${MIN_PASSWORD_LENGTH} characters. Share it with the receiver in person.`}
        />
        <Button
          type="submit"
          variant="contained"
          color="primary"
          size="large"
          startIcon={<LockIcon />}
          disabled={!canSubmit}
        >
          {isSending ? "Encrypting…" : "Encrypt"}
        </Button>
        {error && (
          <p className={classes.error} role="alert">
            ! {error}
          </p>
        )}
      </form>
      <div className={classes.history} aria-live="polite">
        {history.length === 0 ? (
          <span className={classes.empty}>
            &gt; awaiting input<span className={classes.cursor}>_</span>
          </span>
        ) : (
          history
            .slice()
            .reverse()
            .map((item) => (
              <OutputBlock
                key={item.id}
                text={item.message}
                meta={timeFormat.format(new Date(item.createdAt))}
                copyLabel="Copy emojis"
              />
            ))
        )}
      </div>
    </TerminalPanel>
  );
};

const mapStateToProps = (state) => ({
  history: state.data,
});

export default connect(mapStateToProps, { appendData })(EncryptPanel);
