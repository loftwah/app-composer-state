import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  accountId: "1003dc1d93af0ebea56b2f1252f89627",
  worker: {
    name: "composer-state",
    compatibilityDate: "2026-10-13",
    entrypoint: "worker.ts",
    previewUrls: false,
    workersDev: false,
    assets: {
      runWorkerFirst: true,
    },
    domains: ["ai.loftwah.com"],
    env: {
      ASSETS: bindings.assets(),
    },
  },
});
