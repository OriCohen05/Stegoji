import { StegojiError } from "./stegoji";

export const toErrorMessage = (error) => {
  if (error instanceof StegojiError) {
    return error.message;
  }
  console.error(error);
  return "Something went wrong. Make sure the page is opened over https or localhost.";
};
