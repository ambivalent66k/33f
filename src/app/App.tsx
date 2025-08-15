import { Provider } from "react-redux";
import { ProfilePage } from "@pages/ProfilePage";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { theme } from "@shared/theme/theme";
import { StyledEngineProvider } from "@mui/material/styles";
import { AuthGuard } from "@app/providers/AuthGuard";

export function App() {
  return (
    <StyledEngineProvider injectFirst>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthGuard>
          <ProfilePage />
        </AuthGuard>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
