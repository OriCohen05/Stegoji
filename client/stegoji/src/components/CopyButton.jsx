import React, { useEffect, useRef, useState } from "react";
import { Button } from "@material-ui/core";
import CheckIcon from "@material-ui/icons/Check";
import FileCopyOutlined from "@material-ui/icons/FileCopyOutlined";

const RESET_AFTER_MS = 1500;

const LABELS = { copied: "Copied", failed: "Copy failed" };

export const CopyButton = ({ text, label = "Copy" }) => {
  const [status, setStatus] = useState("idle");
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), RESET_AFTER_MS);
  };

  return (
    <Button
      size="small"
      color={status === "failed" ? "secondary" : "primary"}
      startIcon={status === "copied" ? <CheckIcon /> : <FileCopyOutlined />}
      onClick={copy}
    >
      {LABELS[status] ?? label}
    </Button>
  );
};
