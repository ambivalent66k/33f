import { ReactNode, useEffect, useState } from "react";
import { Box, CircularProgress } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { AppDispatch, RootState } from "@app/store";
import { fetchUserFromServer } from "@entities/user/model/userSlice";
import { LoginOverlay } from "@features/auth/login/ui/LoginOverlay";
import { AuthGuardProps } from "@shared/types";

export const AuthGuard = ({ children }: AuthGuardProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile, loading, isAuthenticated } = useSelector((state: RootState) => state.user);
  const [state, setState] = useState<"checking" | "needLogin" | "ready">("checking");

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      setState("needLogin");
      return;
    }

    if (profile && isAuthenticated) {
      setState("ready");
      return;
    }

    setState("checking");
    dispatch(fetchUserFromServer())
      .unwrap()
      .then(() => {
        setState("ready");
      })
      .catch(() => {
        setState("needLogin");
      });
  }, [dispatch, profile, isAuthenticated]);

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


