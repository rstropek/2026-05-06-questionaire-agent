import ora from "ora";

export async function withSpinner<T>(
	label: string,
	fn: () => Promise<T>,
): Promise<T> {
	const spinner = ora(label).start();

	try {
		return await fn();
	} finally {
		spinner.stop();
	}
}
