import { Agent, type UnknownContext } from "@openai/agents";

import { config } from "../config.js";
import { ReviewReport } from "../schemas/review.js";
import { attachProgressLogger } from "../ui/progress.js";

export function createReviewAgent(): Agent<
	UnknownContext,
	typeof ReviewReport
> {
	const reviewer = new Agent({
		name: "ReviewAgent",
		instructions: [
			"You are a specialist survey reviewer.",
			"Input is a JSON survey or a pasted survey draft.",
			"Check for ordering effects, demographic placement, length and drop-off risk, scale gaps, question type consistency, and survey-level bias.",
			"Identify leading wording, double-barreled questions, loaded language, social desirability bias, missing answer options, and unclear scales.",
			"Return a structured review report with a 1 to 10 overall score, concise summary, findings, and wouldShipIt.",
			"Use precise locations such as survey, section[0], or section[1].question[2].",
			"Keep findings practical and actionable.",
		].join("\n"),
		model: config.REVIEW_MODEL,
		modelSettings: {
			reasoning: {
				effort: config.REASONING_EFFORT,
			},
		},
		outputType: ReviewReport,
	});

	attachProgressLogger(reviewer, "ReviewAgent");

	return reviewer;
}
