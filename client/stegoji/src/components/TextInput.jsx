import React, { useState } from "react";
import TextField from "@material-ui/core/TextField";
import Button from "@material-ui/core/Button";
import SendIcon from "@material-ui/icons/Send";
import { createStyles, makeStyles } from "@material-ui/core/styles";
import { encryptMessage } from "../Service/httpService";

const useStyles = makeStyles((theme) =>
  createStyles({
    wrapForm: {
      display: "flex",
      justifyContent: "center",
      width: "95%",
      margin: `${theme.spacing(0)} auto`,
    },
    wrapText: {
      width: "100%",
    },
  })
);

export const TextInput = ({ onDataUpdate }) => {
  const classes = useStyles();
  const [inputText, setInputText] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const formSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) {
      return;
    }

    setIsSending(true);
    setError("");
    try {
      const data = await encryptMessage(inputText);
      onDataUpdate({ message: data.message, key: data.key });
      setInputText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form
      className={classes.wrapForm}
      onSubmit={formSubmit}
      noValidate
      autoComplete="off"
    >
      <TextField
        label="Write something"
        className={classes.wrapText}
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        error={Boolean(error)}
        helperText={error}
      />
      <Button
        variant="contained"
        color="primary"
        type="submit"
        disabled={isSending || !inputText.trim()}
      >
        <SendIcon />
      </Button>
    </form>
  );
};
