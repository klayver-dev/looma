// Gera `src/types/api.ts` a partir do contrato em `docs/api/openapi.json`.
// Uso: npm run api:types
import { readFile, writeFile } from "node:fs/promises";

import { format } from "prettier";

const SOURCE = new URL("../docs/api/openapi.json", import.meta.url);
const TARGET = new URL("../src/types/api.ts", import.meta.url);

// Nomes que o navegador já usa.
const RENAMED = { Error: "ApiErrorBody", Notification: "AppNotification" };

const { components } = JSON.parse(await readFile(SOURCE, "utf8"));

const nameOf = (name) => RENAMED[name] ?? name;
const comment = (text) =>
  text ? `/** ${text.replace(/\s+/g, " ").trim()} */\n` : "";

function toType(schema) {
  if (schema.$ref) return nameOf(schema.$ref.split("/").pop());
  if (schema.const !== undefined) return JSON.stringify(schema.const);
  if (schema.enum)
    return schema.enum.map((value) => JSON.stringify(value)).join(" | ");
  if (schema.allOf) return schema.allOf.map(toType).join(" & ");

  const options = schema.oneOf ?? schema.anyOf;
  if (options) return [...new Set(options.map(toType))].join(" | ");

  return [schema.type].flat().map((type) => byType(type, schema)).join(" | ");
}

function byType(type, schema) {
  if (type === "integer" || type === "number") return "number";
  if (type === "array") return `(${toType(schema.items)})[]`;
  if (type !== "object") return type;

  const required = new Set(schema.required);
  const fields = Object.entries(schema.properties).map(
    ([name, field]) =>
      `${comment(field.description)}${name}${required.has(name) ? "" : "?"}: ${toType(field)};`,
  );
  return `{\n${fields.join("\n")}\n}`;
}

const types = Object.entries(components.schemas).map(
  ([name, schema]) =>
    `${comment(schema.description)}export type ${nameOf(name)} = ${toType(schema)};`,
);

const header =
  "// Gerado por `npm run api:types` a partir de `docs/api/openapi.json`. Não edite à mão.\n\n";

await writeFile(
  TARGET,
  await format(header + types.join("\n\n"), { parser: "typescript" }),
);
