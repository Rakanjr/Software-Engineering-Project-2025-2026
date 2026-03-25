import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		globals: true,
		environment: "edge-runtime",
	},
	resolve: {
		alias: {
			"convex-test": "convex-test/dist/index.js",
		},
	},
});
