import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "");
    const envApiUrl = env.VITE_API_URL || "http://localhost:8080/api/v1";
    let targetOrigin;
    let apiPath = "/api/v1";
    try {
        const parsed = new URL(envApiUrl);
        targetOrigin = `${parsed.protocol}//${parsed.host}`;
        apiPath = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "/api/v1";
    }
    catch {
        targetOrigin = "http://localhost:8080";
        apiPath = envApiUrl.startsWith("/") ? envApiUrl : "/api/v1";
    }
    return {
        plugins: [react(), tsconfigPaths()],
        server: {
            cors: true,
            proxy: {
                [apiPath]: {
                    target: targetOrigin,
                    changeOrigin: true,
                    secure: false,
                },
            },
        },
    };
});
