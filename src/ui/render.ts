import boxen from "boxen";
import chalk from "chalk";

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
