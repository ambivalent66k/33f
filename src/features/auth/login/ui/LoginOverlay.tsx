import { useState } from "react";
import { Box, Typography, Button, TextField } from "@mui/material";
import { login } from "@app/providers/authProvider";
import { LoginOverlayProps } from "@shared/types";
import styles from "./LoginOverlay.module.css";

export const LoginOverlay = ({ onSuccess }: LoginOverlayProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmationPassword, setConfirmationPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleLogin = () => {
    setAuthError(null);
    setAuthLoading(true);
    login({ email, password, confirmationPassword })
      .then(function (tokens) {
        if (typeof window !== "undefined") {
          if (tokens && tokens.accessToken) localStorage.setItem("accessToken", tokens.accessToken);
          if (tokens && tokens.refreshToken) localStorage.setItem("refreshToken", tokens.refreshToken);
        }
        if (onSuccess) onSuccess();
      })
      .catch(function (e) {
        var serverMessage = e && e.response && e.response.data && e.response.data.message ? e.response.data.message : null;
        setAuthError(serverMessage || (e && e.message) || "Не удалось войти");
      })
      .then(function () {
        setAuthLoading(false);
      });
  };

  return (
    <Box className={styles.overlay}>
      <Box className={styles.modal}>
        <img src="/assets/logo-main.svg" alt="Logo" className={styles.logo} />
        <Box className={styles.form}>
          <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
          <TextField label="Пароль" type="password" value={password} onChange={(e) => setPassword(e.target.value)} fullWidth />
          <TextField label="Повтор пароля" type="password" value={confirmationPassword} onChange={(e) => setConfirmationPassword(e.target.value)} fullWidth />
          {authError ? <Typography variant="caption" className={styles.error}>{authError}</Typography> : null}
          <Box className={styles.actions}>
            <Button variant="contained" fullWidth onClick={handleLogin} disabled={authLoading}>{authLoading ? "Вход..." : "Войти"}</Button>
          </Box>
          <a href="#" className={styles.forgot} onClick={(e) => e.preventDefault()}>Забыли пароль?</a>
        </Box>
      </Box>
    </Box>
  );
};