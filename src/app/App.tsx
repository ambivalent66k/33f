import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ProfilePage } from "@pages/ProfilePage/index";
import { AdminPage } from "@pages/AdminPage/index";
import { AdminUserPage } from "@pages/AdminUserPage/index";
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
          <Router>
            <Routes>
              <Route path="/" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/admin/users/:userId" element={<AdminUserPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthGuard>
      </ThemeProvider>
    </StyledEngineProvider>
  );
}
