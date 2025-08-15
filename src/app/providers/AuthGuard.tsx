import { ReactNode, useEffect, useState } from "react";
import { Box, CircularProgress } from "@mui/material";
import { getMe } from "@app/providers/userProvider";
import { LoginOverlay } from "@features/auth/login/ui/LoginOverlay";

type Props = {
  children: ReactNode;
};

export const AuthGuard = ({ children }: Props) => {
  const [state, setState] = useState<"checking" | "needLogin" | "ready">("checking");

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      setState("needLogin");
      return;
    }
    setState("checking");
    getMe()
      .then(function () {
        setState("ready");
      })
      .catch(function () {
        setState("needLogin");
      });
  }, []);

  if (state === "checking") {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (state === "needLogin") {
    return <LoginOverlay onSuccess={() => setState("ready")} />;
  }

  return <>{children}</>;
};


