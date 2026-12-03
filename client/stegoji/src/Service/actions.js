export const appendData = (message) => ({
  type: "APPEND_DATA",
  payload: {
    id: crypto.randomUUID(),
    message,
    createdAt: new Date().toISOString(),
  },
});
