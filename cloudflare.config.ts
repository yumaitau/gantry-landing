import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "gantry-marketing",
		compatibilityDate: "2026-09-25",
		entrypoint,
		domains: ["gantry.yumait.au"],
		assets: {
			runWorkerFirst: ["/api/*"],
			notFoundHandling: "none",
		},
		env: {
			ASSETS: bindings.assets(),
			EMAIL: bindings.sendEmail({
				allowedDestinationAddresses: ["hello@yumait.com.au"],
				allowedSenderAddresses: ["gantry@yumait.au"],
			}),
			TURNSTILE_SECRET_KEY: bindings.secret(),
			TURNSTILE_SITE_KEY: bindings.text("0x4AAAAAAG4p0ckYkrwsq5qW"),
			ENQUIRY_TO: bindings.text("hello@yumait.com.au"),
			ENQUIRY_FROM: bindings.text("gantry@yumait.au"),
			ALLOWED_ORIGIN: bindings.text("https://gantry.yumait.au"),
		},
	},
});
