import { expect, it } from "vitest";

import { claudeCommand } from "@/utils/claude-command";

const ORIGIN = "http://localhost:3000";

it("usa o endereço do site quando a API está nele", () => {
  expect(claudeCommand("looma_abc", "/v1", ORIGIN)).toBe(
    'claude mcp add --transport http --scope user looma http://localhost:3000/v1/mcp --header "Authorization: Bearer looma_abc"',
  );
});

it("usa o endereço da API quando ela fica em outro lugar", () => {
  expect(
    claudeCommand("looma_abc", "https://api.exemplo.com/v1/", ORIGIN),
  ).toContain(" https://api.exemplo.com/v1/mcp ");
});
