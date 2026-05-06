import path from "node:path";

import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true });

const envSchema = z.object({
	OPENAI_API_KEY: z.preprocess(
		(value) => (typeof value === "string" ? value.trim() : ""),
		z
			.string()
			.min(
				1,
				"OPENAI_API_KEY is required. Add it to .env or export it before running the app.",
			),
	),
	TRIAGE_MODEL: z.string().trim().min(1).default("gpt-5.4"),
	COACH_MODEL: z.string().trim().min(1).default("gpt-5.4"),
	DESIGNER_MODEL: z.string().trim().min(1).default("gpt-5.4"),
	REVIEW_MODEL: z.string().trim().min(1).default("gpt-5.4"),
	LIBRARY_MODEL: z.string().trim().min(1).default("gpt-5.4"),
	JUDGE_MODEL: z.string().trim().min(1).default("gpt-5.4"),
	REASONING_EFFORT: z
		.enum(["minimal", "low", "medium", "high"])
		.default("medium"),
	SURVEY_DIR: z.string().trim().min(1).default("./surveys"),
	LOG_LEVEL: z.enum(["info", "debug"]).default("info"),
	TRACE_ENABLED: z
		.enum(["true", "false"])
		.default("true")
		.transform((value) => value === "true"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
	const message = parsed.error.issues
		.map((issue) => `${issue.path.join(".")}: ${issue.message}`)
		.join("\n");

	throw new Error(`Invalid environment configuration:\n${message}`);
}

export const config = Object.freeze({
	...parsed.data,
	SURVEY_DIR: path.resolve(parsed.data.SURVEY_DIR),
});
