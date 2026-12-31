import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "starknights-bfe-experience",
		compatibilityDate: "2025-07-12",
		entrypoint: "server/index.ts",
		observability: {
			enabled: true,
		},
		assets: {
			notFoundHandling: "single-page-application",
		},
		domains: ["starknights.app", "starknights.gay"],
	},
});
