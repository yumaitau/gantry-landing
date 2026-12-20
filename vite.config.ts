import { resolve } from "node:path";
import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [cloudflare()],
	environments: {
		client: {
			build: {
				rollupOptions: {
					input: {
						main: resolve(import.meta.dirname, "index.html"),
						docs: resolve(import.meta.dirname, "docs/index.html"),
					},
				},
			},
		},
	},
});
