import { CssBaseline, ThemeProvider } from "@material-ui/core";
import Stegoji from "./pages/Stegoji";
import ReduxProvider from "./Service/store";
import theme from "./theme";

const App = () => (
  <ReduxProvider>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Stegoji />
    </ThemeProvider>
  </ReduxProvider>
);

export default App;
