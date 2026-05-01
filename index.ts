import { runAgent } from "./src/agents/terminal";

console.log("Hello via Bun!");

const userPrompt =
	"Escreva uma poesia sobre a beleza da natureza e salve em um arquivo chamado poesia.txt";

runAgent(userPrompt);
