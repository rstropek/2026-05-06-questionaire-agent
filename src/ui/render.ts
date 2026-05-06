import boxen from "boxen";
import chalk from "chalk";
import Table from "cli-table3";

import {
	ReviewReport,
	type ReviewReport as ReviewReportData,
} from "../schemas/review.js";
import { Survey, type Survey as SurveyData } from "../schemas/survey.js";

export function printAssistant(text: string, agentName: string): void {
	const output = text.trim().length > 0 ? text : "(No response text)";

	console.log(
		boxen(output, {
			borderColor: "cyan",
			padding: 1,
			title: agentName,
			titleAlignment: "left",
		}),
	);
}

export function printTraceUrl(url: string | undefined): void {
	if (!url) {
		return;
	}

	console.error(chalk.dim(url));
}

export function renderSurvey(survey: SurveyData): void {
	const questionCount = survey.sections.reduce(
		(count, section) => count + section.questions.length,
		0,
	);

	console.log(
		boxen(
			[
				chalk.bold(survey.title),
				survey.description,
				"",
				`Topic: ${survey.topic}`,
				`Estimated duration: ${survey.estimatedDurationMinutes} minutes`,
				`Sections: ${survey.sections.length}`,
				`Questions: ${questionCount}`,
			].join("\n"),
			{
				borderColor: "green",
				padding: 1,
				title: "Survey",
				titleAlignment: "left",
			},
		),
	);

	const table = new Table({
		head: ["Section", "ID", "Type", "Required", "Question"],
		wordWrap: true,
		colWidths: [24, 12, 16, 10, 56],
	});

	for (const section of survey.sections) {
		for (const question of section.questions) {
			table.push([
				section.title,
				question.id,
				question.type,
				question.required ? "yes" : "no",
				question.text,
			]);
		}
	}

	console.log(table.toString());
}

export function renderReview(report: ReviewReportData): void {
	const color = report.wouldShipIt ? "green" : "yellow";

	console.log(
		boxen(
			[
				chalk.bold(`Score: ${report.overallScore}/10`),
				`Would ship: ${report.wouldShipIt ? "yes" : "no"}`,
				"",
				report.summary,
			].join("\n"),
			{
				borderColor: color,
				padding: 1,
				title: "Review",
				titleAlignment: "left",
			},
		),
	);

	if (report.findings.length === 0) {
		console.log(chalk.dim("No findings."));
		return;
	}

	const table = new Table({
		head: ["Severity", "Location", "Issue", "Suggestion"],
		wordWrap: true,
		colWidths: [12, 22, 44, 44],
	});

	for (const finding of report.findings) {
		table.push([
			finding.severity,
			finding.location,
			finding.issue,
			finding.suggestion,
		]);
	}

	console.log(table.toString());
}

export function renderTurnOutput(
	reply: string,
	finalOutput: unknown,
	agentName: string,
): void {
	const survey = Survey.safeParse(finalOutput);

	if (survey.success) {
		renderSurvey(survey.data);
		return;
	}

	const review = ReviewReport.safeParse(finalOutput);

	if (review.success) {
		renderReview(review.data);
		return;
	}

	printAssistant(reply, agentName);
}
