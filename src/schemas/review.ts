import { z } from "zod";

export const Finding = z.object({
	severity: z.enum(["info", "warning", "critical"]),
	location: z.string(),
	issue: z.string(),
	suggestion: z.string(),
});

export const ReviewReport = z.object({
	overallScore: z.number().min(1).max(10),
	summary: z.string(),
	findings: z.array(Finding),
	wouldShipIt: z.boolean(),
});

export type Finding = z.infer<typeof Finding>;
export type ReviewReport = z.infer<typeof ReviewReport>;
