import React, { useState } from "react";
import { connect } from "react-redux";
import { createStyles, makeStyles } from "@material-ui/core/styles";
import { Paper } from "@material-ui/core";
import { appendData } from "../Service/actions";
import { decryptMessage } from "../Service/httpService";
import { TextInput } from "../components/TextInput";
import { MessageLeft, MessageRight } from "../components/Message";

const useStyles = makeStyles(() =>
  createStyles({
    paper: {
      width: "80vw",
      height: "80vh",
      maxWidth: "500px",
      maxHeight: "700px",
      display: "flex",
      alignItems: "center",
      flexDirection: "column",
      position: "relative",
    },
    container: {
      width: "100vw",
      height: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    messagesBody: {
      width: "calc( 100% - 20px )",
      margin: 10,
      overflowY: "scroll",
      height: "calc( 100% - 80px )",
    },
  })
);

function Chat({ messages, appendData }) {
  const classes = useStyles();
  const [key, setKey] = useState("");
  const [encrypted, setEncrypted] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setOutput("");
    try {
      const data = await decryptMessage(encrypted, key);
      setOutput(data.output);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className={classes.container}>
      <Paper className={classes.paper} elevation={2}>
        <h1>Encryptor</h1>
        <Paper className={classes.messagesBody}>
          {messages.map((item, index) => (
            <MessageRight
              key={index}
              message={item.message}
              timestamp={`key: ${item.key}`}
            />
          ))}
        </Paper>
        <TextInput onDataUpdate={appendData} />
      </Paper>
      <Paper className={classes.paper} elevation={2}>
        <h1>Decryptor</h1>
        <Paper className={classes.messagesBody}>
          <form onSubmit={handleSubmit}>
            <div>
              <label>
                Message:
                <input
                  type="text"
                  value={encrypted}
                  onChange={(event) => setEncrypted(event.target.value)}
                />
              </label>
            </div>
            <div>
              <label>
                Key:
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                />
              </label>
            </div>
            <button type="submit" disabled={!encrypted.trim() || !key}>
              Decrypt
            </button>
            {error && <p role="alert">{error}</p>}
            {output && <MessageLeft message={output} />}
          </form>
        </Paper>
      </Paper>
    </div>
  );
}

const mapStateToProps = (state) => ({
  messages: state.data,
});

export default connect(mapStateToProps, { appendData })(Chat);
