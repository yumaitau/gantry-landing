interface EnquiryPayload {
	name?: unknown;
	email?: unknown;
	organisation?: unknown;
	phone?: unknown;
	interest?: unknown;
	environment?: unknown;
	message?: unknown;
	website?: unknown; // honeypot
	turnstileToken?: unknown;
}

interface TurnstileVerifyResponse {
	success: boolean;
	hostname?: string;
	action?: string;
	cdata?: string;
	"error-codes"?: string[];
}

const MAX_BODY_BYTES = 16_384;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ALLOWED_INTERESTS = new Set([
	"30-Day Guided Pilot",
	"Enterprise & Gov Support (A$35,000/yr)",
	"Defence & Multi-Enclave Support (A$85,000/yr)",
	"Team & Portal Support (A$15,000/yr)",
	"Architecture Review",
	"General Enquiry",
]);

const ALLOWED_ENVIRONMENTS = new Set([
	"Commercial / Enterprise",
	"OFFICIAL / OFFICIAL: Sensitive",
	"PROTECTED / High-Assurance",
	"Air-Gapped / Cross-Domain",
	"Not sure yet",
]);

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			"Cache-Control": "no-store",
			"X-Content-Type-Options": "nosniff",
		},
	});
}

function cleanSingleLine(value: unknown, maxLen: number): string {
	if (typeof value !== "string") return "";
	return value
		.replace(/[\r\n\t]+/g, " ")
		.replace(/\s{2,}/g, " ")
		.trim()
		.slice(0, maxLen);
}

function cleanMultiLine(value: unknown, maxLen: number): string {
	if (typeof value !== "string") return "";
	return value
		.replace(/\r\n/g, "\n")
		.replace(/\r/g, "\n")
		.trim()
		.slice(0, maxLen);
}

function escapeHtml(text: string): string {
	return text
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
		.replace(/'/g, "&#39;");
}

function isOriginAllowed(request: Request, allowedOrigin: string): boolean {
	const origin = request.headers.get("Origin");
	if (!origin) return true; // Same-origin or direct non-browser check
	if (origin === allowedOrigin) return true;
	try {
		const u = new URL(origin);
		return u.hostname === "localhost" || u.hostname === "127.0.0.1";
	} catch {
		return false;
	}
}

function formatCanberraTime(date: Date): string {
	try {
		return new Intl.DateTimeFormat("en-AU", {
			timeZone: "Australia/Sydney",
			dateStyle: "medium",
			timeStyle: "medium",
		}).format(date);
	} catch {
		return date.toISOString();
	}
}

async function handleEnquiry(request: Request, env: Env): Promise<Response> {
	if (request.method !== "POST") {
		return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
	}

	if (!isOriginAllowed(request, env.ALLOWED_ORIGIN)) {
		return jsonResponse({ ok: false, error: "Request origin is not permitted." }, 403);
	}

	const contentType = request.headers.get("Content-Type") || "";
	if (!contentType.toLowerCase().includes("application/json")) {
		return jsonResponse({ ok: false, error: "Expected application/json payload." }, 415);
	}

	const contentLength = Number(request.headers.get("Content-Length") || "0");
	if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
		return jsonResponse({ ok: false, error: "Request payload is too large." }, 413);
	}

	const rawText = await request.text();
	if (rawText.length > MAX_BODY_BYTES) {
		return jsonResponse({ ok: false, error: "Request payload is too large." }, 413);
	}

	let payload: EnquiryPayload;
	try {
		payload = JSON.parse(rawText) as EnquiryPayload;
	} catch {
		return jsonResponse({ ok: false, error: "Invalid JSON request body." }, 400);
	}

	// Honeypot check: silently accept bot submissions without sending mail
	const honeypot = cleanSingleLine(payload.website, 120);
	if (honeypot.length > 0) {
		return jsonResponse({
			ok: true,
			referenceId: "GAN-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
		});
	}

	const name = cleanSingleLine(payload.name, 120);
	const email = cleanSingleLine(payload.email, 160).toLowerCase();
	const organisation = cleanSingleLine(payload.organisation, 160);
	const phone = cleanSingleLine(payload.phone, 40);
	const rawInterest = cleanSingleLine(payload.interest, 80);
	const interest = ALLOWED_INTERESTS.has(rawInterest) ? rawInterest : "30-Day Guided Pilot";
	const rawEnvironment = cleanSingleLine(payload.environment, 80);
	const environment = ALLOWED_ENVIRONMENTS.has(rawEnvironment)
		? rawEnvironment
		: "Not sure yet";
	const message = cleanMultiLine(payload.message, 3000);
	const turnstileToken = cleanSingleLine(payload.turnstileToken, 2048);

	if (name.length < 2) {
		return jsonResponse({ ok: false, error: "Please enter your full name." }, 400);
	}
	if (!EMAIL_RE.test(email)) {
		return jsonResponse({ ok: false, error: "Please enter a valid work email address." }, 400);
	}
	if (organisation.length < 2) {
		return jsonResponse({ ok: false, error: "Please enter your organisation or agency name." }, 400);
	}
	if (message.length < 10) {
		return jsonResponse(
			{ ok: false, error: "Please include a short summary of your enquiry (at least 10 characters)." },
			400,
		);
	}
	if (!turnstileToken) {
		return jsonResponse(
			{ ok: false, error: "Please complete the Cloudflare Turnstile verification check." },
			400,
		);
	}

	if (!env.TURNSTILE_SECRET_KEY) {
		console.error("TURNSTILE_SECRET_KEY is not configured");
		return jsonResponse(
			{ ok: false, error: "Enquiry verification is temporarily unavailable. Please email hello@yumait.com.au directly." },
			503,
		);
	}

	// Verify Cloudflare Turnstile token server-side
	const remoteIp = request.headers.get("CF-Connecting-IP") || "";
	const verifyBody = new URLSearchParams();
	verifyBody.set("secret", env.TURNSTILE_SECRET_KEY);
	verifyBody.set("response", turnstileToken);
	if (remoteIp) {
		verifyBody.set("remoteip", remoteIp);
	}

	let verifyResult: TurnstileVerifyResponse;
	try {
		const verifyResp = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: verifyBody.toString(),
		});
		if (!verifyResp.ok) {
			throw new Error(`siteverify HTTP ${verifyResp.status}`);
		}
		verifyResult = (await verifyResp.json()) as TurnstileVerifyResponse;
	} catch (err) {
		console.error("Turnstile siteverify request failed:", err);
		return jsonResponse(
			{ ok: false, error: "Could not reach verification service. Please try again in a moment." },
			502,
		);
	}

	if (!verifyResult.success) {
		console.warn("Turnstile verification rejected:", verifyResult["error-codes"]);
		return jsonResponse(
			{
				ok: false,
				error: "Human verification failed or expired. Please complete the Turnstile check again.",
			},
			403,
		);
	}

	const allowedHost = new URL(env.ALLOWED_ORIGIN).hostname;
	if (
		verifyResult.hostname &&
		verifyResult.hostname !== allowedHost &&
		verifyResult.hostname !== "localhost" &&
		verifyResult.hostname !== "127.0.0.1"
	) {
		console.warn("Turnstile hostname mismatch:", verifyResult.hostname);
		return jsonResponse({ ok: false, error: "Verification hostname mismatch." }, 403);
	}

	// Build structured HTML + plain-text email for hello@yumait.com.au
	const referenceId = "GAN-" + crypto.randomUUID().slice(0, 8).toUpperCase();
	const now = new Date();
	const canberraTime = formatCanberraTime(now);
	const cf = (request as Request & { cf?: { country?: string; colo?: string } }).cf;
	const edgeLocation = [cf?.country, cf?.colo].filter(Boolean).join(" / ") || "Unknown";

	const subject = `[Gantry Enquiry ${referenceId}] ${interest} (${organisation})`;

	const textLines = [
		`New Gantry Website Enquiry (${referenceId})`,
		`========================================`,
		`Submitted:     ${canberraTime} (Canberra) / ${now.toISOString()}`,
		`Name:          ${name}`,
		`Work Email:    ${email}`,
		`Organisation:  ${organisation}`,
		...(phone ? [`Phone:         ${phone}`] : []),
		`Enquiry Type:  ${interest}`,
		`Environment:   ${environment}`,
		`Edge / Source: ${edgeLocation} (${env.ALLOWED_ORIGIN})`,
		``,
		`Message:`,
		`----------------------------------------`,
		message,
		`----------------------------------------`,
		`Reply directly to this email to respond to ${name} <${email}>.`,
	];
	const text = textLines.join("\n");

	const html = `<!DOCTYPE html>
<html lang="en-AU">
<body style="margin:0;padding:24px;background:#F7F6F3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#171614;">
  <div style="max-width:620px;margin:0 auto;background:#FFFFFF;border:1px solid #E2DFD8;border-radius:10px;overflow:hidden;">
    <div style="background:#151412;color:#F5F4F0;padding:20px 24px;border-bottom:4px solid #B45309;">
      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#F59E0B;font-weight:700;">Gantry by Yuma IT · Website Enquiry</div>
      <h1 style="margin:6px 0 0;font-size:20px;line-height:1.25;color:#FFFFFF;">${escapeHtml(interest)}</h1>
      <div style="margin-top:6px;font-size:12px;color:#A9A49B;">Ref: ${escapeHtml(referenceId)} · ${escapeHtml(canberraTime)} (Canberra)</div>
    </div>
    <div style="padding:24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
        <tr><td style="padding:7px 0;color:#6E6A63;width:130px;border-bottom:1px solid #F1EFEA;"><strong>Name</strong></td><td style="padding:7px 0;border-bottom:1px solid #F1EFEA;">${escapeHtml(name)}</td></tr>
        <tr><td style="padding:7px 0;color:#6E6A63;border-bottom:1px solid #F1EFEA;"><strong>Work Email</strong></td><td style="padding:7px 0;border-bottom:1px solid #F1EFEA;"><a href="mailto:${escapeHtml(email)}" style="color:#0F766E;">${escapeHtml(email)}</a></td></tr>
        <tr><td style="padding:7px 0;color:#6E6A63;border-bottom:1px solid #F1EFEA;"><strong>Organisation</strong></td><td style="padding:7px 0;border-bottom:1px solid #F1EFEA;">${escapeHtml(organisation)}</td></tr>
        ${phone ? `<tr><td style="padding:7px 0;color:#6E6A63;border-bottom:1px solid #F1EFEA;"><strong>Phone</strong></td><td style="padding:7px 0;border-bottom:1px solid #F1EFEA;">${escapeHtml(phone)}</td></tr>` : ""}
        <tr><td style="padding:7px 0;color:#6E6A63;border-bottom:1px solid #F1EFEA;"><strong>Enquiry Type</strong></td><td style="padding:7px 0;border-bottom:1px solid #F1EFEA;">${escapeHtml(interest)}</td></tr>
        <tr><td style="padding:7px 0;color:#6E6A63;"><strong>Environment</strong></td><td style="padding:7px 0;">${escapeHtml(environment)}</td></tr>
      </table>

      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.06em;color:#6E6A63;font-weight:700;margin-bottom:8px;">Enquiry Details</div>
      <div style="background:#F7F6F3;border:1px solid #E2DFD8;border-radius:8px;padding:14px 16px;font-size:14px;line-height:1.6;white-space:pre-wrap;">${escapeHtml(message)}</div>

      <p style="margin:20px 0 0;font-size:12px;color:#6E6A63;">
        Verified by Cloudflare Turnstile · Edge: ${escapeHtml(edgeLocation)} · Reply directly to respond to ${escapeHtml(name)}.
      </p>
    </div>
  </div>
</body>
</html>`;

	try {
		await env.EMAIL.send({
			to: env.ENQUIRY_TO,
			from: { email: env.ENQUIRY_FROM, name: "Gantry by Yuma IT" },
			replyTo: { email, name },
			subject,
			html,
			text,
		});
	} catch (err) {
		const code = (err as { code?: string })?.code || "UNKNOWN";
		console.error(`Cloudflare Email send failed (${code}):`, err);
		return jsonResponse(
			{
				ok: false,
				error: "We could not deliver your enquiry right now. Please email hello@yumait.com.au directly.",
			},
			502,
		);
	}

	return jsonResponse({ ok: true, referenceId });
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/api/health") {
			return jsonResponse({
				ok: true,
				service: "gantry-marketing",
				host: new URL(env.ALLOWED_ORIGIN).hostname,
				turnstileConfigured: Boolean(env.TURNSTILE_SECRET_KEY),
			});
		}

		if (url.pathname === "/api/enquiry") {
			return handleEnquiry(request, env);
		}

		if (url.pathname.startsWith("/api/")) {
			return jsonResponse({ ok: false, error: "Not found." }, 404);
		}

		return env.ASSETS.fetch(request);
	},
} satisfies ExportedHandler<Env>;
