import { Provider } from "react-redux";
// import { store } from "./store";
import { ProfilePage } from "@pages/ProfilePage";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { theme } from "@shared/theme/theme";
import { StyledEngineProvider } from "@mui/material/styles";

export function App() {
  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ProfilePage />
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
