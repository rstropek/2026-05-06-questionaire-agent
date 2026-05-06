import { z } from "zod";

export const QuestionType = z.enum([
	"single_choice",
	"multiple_choice",
	"likert_5",
	"likert_7",
	"open_text",
	"ranking",
	"nps",
]);

export const Question = z.object({
	id: z.string(),
	text: z.string(),
	type: QuestionType,
	required: z.boolean().default(true),
	options: z.array(z.string()).optional(),
	rationale: z.string(),
});

export const Section = z.object({
	title: z.string(),
	questions: z.array(Question).min(1),
});

export const Survey = z.object({
	id: z.string(),
	title: z.string(),
	description: z.string(),
	topic: z.string(),
	estimatedDurationMinutes: z.number(),
	sections: z.array(Section).min(1),
	createdAt: z.iso.datetime(),
	version: z.number().default(1),
});

export type QuestionType = z.infer<typeof QuestionType>;
export type Question = z.infer<typeof Question>;
export type Section = z.infer<typeof Section>;
export type Survey = z.infer<typeof Survey>;
