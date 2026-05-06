import boxen from "boxen";
import chalk from "chalk";

const banner = boxen(chalk.bold.cyan("Survey Builder Multi-Agent Demo"), {
	borderColor: "cyan",
	padding: 1,
});

console.log(banner);
