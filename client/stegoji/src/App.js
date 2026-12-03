import Chat from "./pages/Chat";
import ReduxProvider from "./Service/store";

const App = () => (
  <ReduxProvider>
    <Chat />
  </ReduxProvider>
);

export default App;
