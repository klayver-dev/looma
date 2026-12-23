import { expect, it } from "vitest";

import { branchName } from "@/utils/branch";

it.each([
  [
    {
      layer: "WEB",
      name: "Corrigir erro ao salvar endereço no cadastro",
      number: 57,
    },
    "web-corrigir-erro-ao-salvar-endereco-no-cadastro-57",
  ],
  [
    {
      layer: null,
      name: "Trocar o texto do botão de envio",
      number: 63,
    },
    "trocar-o-texto-do-botao-de-envio-63",
  ],
  [{ layer: null, name: " Ação -- 100%! ", number: 1 }, "acao-100-1"],
])("monta a branch %#", (parts, expected) => {
  expect(branchName(parts)).toBe(expected);
});
