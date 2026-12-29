import assert from 'node:assert/strict';
import { test } from 'node:test';
import { aiReferences } from './no-ai-in-ci.mjs';

test('a normal workflow has no AI references', () => {
  const workflow = `jobs:
  quality:
    steps:
      - uses: actions/checkout@v4
      - run: npm run lint
`;
  assert.deepEqual(aiReferences(workflow), []);
});

test('AI keys, actions and MCP servers are reported with their line number', () => {
  const workflow = `jobs:
  review:
    env:
      ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }}
    steps:
      - uses: anthropics/claude-code-action@v1
      - run: npx @playwright/mcp@latest
`;
  assert.deepEqual(
    aiReferences(workflow).map((hit) => hit.line),
    [4, 6, 7],
  );
});

test('a comment that only mentions AI is not a use of it', () => {
  assert.deepEqual(
    aiReferences('# no AI here: Claude is used on the developer machine only\n- run: npm test\n'),
    [],
  );
});
