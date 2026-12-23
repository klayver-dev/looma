import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  // Usa o Chrome instalado na máquina, sem baixar outro navegador.
  projects: [
    { name: "android", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  // O service worker só existe no build de produção.
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    timeout: 180_000,
    // Os testes respondem pela API no navegador. Nesta porta não tem nada.
    env: { API_INTERNAL_URL: "http://localhost:3199" },
  },
});
