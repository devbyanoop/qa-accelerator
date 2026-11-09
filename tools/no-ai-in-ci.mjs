// Fails when a GitHub workflow uses an AI service. AI is allowed on a developer's machine to help write tests (see
// docs/ai-assisted-authoring), but never in CI, so a pipeline run is the same every time and no AI key is ever stored
// as a secret here.
//
//   node tools/no-ai-in-ci.mjs
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const patterns = [
  /anthropic/i,
  /claude/i,
  /openai/i,
  /\bgemini\b/i,
  /copilot/i,
  /\bcodex\b/i,
  /\bllm\b/i,
  /@playwright\/mcp/i,
  /run-test-mcp-server/i,
  /init-agents/i,
  /AI_AUTHORING/,
];

/** The lines of a workflow file that mention an AI service, as `{ line, text }`. Comments are ignored. */
export function aiReferences(text) {
  const found = [];
  text.split(/\r?\n/).forEach((raw, index) => {
    const code = raw.replace(/(^|\s)#.*$/, '');
    if (patterns.some((pattern) => pattern.test(code))) found.push({ line: index + 1, text: raw.trim() });
  });
  return found;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const directory = '.github/workflows';
  const problems = readdirSync(directory)
    .filter((name) => /\.ya?ml$/.test(name))
    .flatMap((name) =>
      aiReferences(readFileSync(path.join(directory, name), 'utf8')).map(
        (hit) => `${directory}/${name}:${hit.line}: ${hit.text}`,
      ),
    );
  if (problems.length) {
    console.error('A workflow uses an AI service. This project keeps AI out of CI:');
    for (const problem of problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  console.log('no workflow uses an AI service.');
}
