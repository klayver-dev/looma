---
name: looma-commit
description: Monta mensagens de commit e nomes de branch do Looma em português, no padrão Conventional Commits, e indica quando separar em mais de um commit. Use sempre que for commitar ou quando pedirem "commit", "commita", "mensagem de commit", "separa os commits", "nome de branch" ou "/looma-commit". Só faz commit ou push com autorização explícita.
---

# Commit do Looma

Entregue a mensagem pronta para usar. Não rode `git add`, `git commit`, `git push` nem crie branch sem autorização explícita na conversa. Autorizar o commit não autoriza o push.

## Passos

1. Rode `git status --short` e `git log -10 --format=%s`.
2. Leia as alterações com `git diff` e `git diff --staged`. O diff não mostra arquivos novos (`??`): abra os que forem necessários para entender a mudança. Em arquivo gerado, como `package-lock.json`, basta o `git diff --stat`.
3. Identifique o que mudou para quem usa ou mantém o sistema, e não só quais arquivos mudaram.
4. Veja se há alterações independentes que pedem commits separados.
5. Escolha o tipo e, se houver um módulo claro, o escopo.
6. Escreva a mensagem e confira a lista no fim deste arquivo.
7. Apresente a mensagem. Se forem vários commits, mostre na ordem, com os arquivos de cada um.

Se já houver arquivos em stage, a mensagem descreve só o que está em stage. Avise o que ficou de fora.

Se aparecer senha, chave ou arquivo `.env`, avise e deixe fora do commit.

## Formato

`<tipo>(<escopo>): <descrição>`

O escopo é opcional. O tipo fica em inglês e a descrição, em português brasileiro.

| Tipo | Quando usar |
| --- | --- |
| `feat` | nova funcionalidade |
| `fix` | correção |
| `chore` | manutenção e tarefas gerais |
| `docs` | documentação |
| `style` | formatação do código, sem mudar o comportamento |
| `refactor` | refatoração |
| `test` | testes |
| `perf` | desempenho |
| `build` | build e dependências |
| `ci` | integração e entrega contínua |

Mudança no visual da tela é `feat` ou `fix`, não `style`. Dependência nova que só serve a uma funcionalidade vai no commit dessa funcionalidade.

Se a mudança quebra algo que já funcionava, use `!` antes dos dois-pontos e explique no rodapé `BREAKING CHANGE:`.

## Escopo

É o módulo, domínio ou funcionalidade afetada, em kebab-case e sem acento. Use o nome que já aparece no código, nas regras (`docs/regras`) ou no histórico do git. Não invente escopo: se a mudança for geral ou não tiver um módulo claro, deixe sem.

## Descrição

- Comece com letra minúscula e não termine com ponto final.
- Use o verbo no infinitivo sempre que possível: adicionar, corrigir, remover.
- Seja objetivo, mas diga o que mudou. Evite "ajustes gerais", "melhorias" e "atualizar arquivos".
- Preserve nomes técnicos, produtos, bibliotecas e módulos.
- Use corpo na mensagem só quando o motivo não ficar claro na primeira linha.

## Exemplos

Servem de referência de estilo. Não copie as descrições.

```
feat(ranking): adicionar pódio do mês e foguinho de dias seguidos
feat(tarefas): adicionar aprovação do admin, recusa com motivo e reenvio
fix(auth): corrigir validação da senha atual
fix: aceitar tarefa sem link da PR ao finalizar
chore(release): atualizar versão da aplicação
build: adicionar vitest e playwright
ci: configurar testes nos runners próprios
```

## Separar commits

Separe quando as alterações forem independentes, ou seja, quando uma puder ser desfeita sem quebrar a outra. Não misture funcionalidade com manutenção:

```
feat(dashboard): adicionar painel de tarefas que precisam de atenção
chore: atualizar versão do recharts
```

Mantenha juntos o código, o teste e a documentação da mesma mudança. Se um mesmo arquivo tiver partes de commits diferentes, avise.

## Branches

Só quando pedirem. Formato: `<tipo>/<descricao-em-kebab-case>`, em português e sem acentos.

```
feat/convite-para-o-time
fix/tempo-da-tarefa-transferida
ci/runners-proprios
```

Isso vale para as branches deste repositório. O comando de branch que o Looma gera para as tarefas dos usuários segue as regras de produto em `docs/regras`.

## Conferir antes de entregar

- O tipo está na tabela e em inglês.
- O escopo existe no projeto ou foi deixado de fora.
- A descrição está em português, começa com minúscula e não tem ponto final.
- A mensagem cobre tudo o que entra no commit e nada além disso.
- Alterações independentes estão separadas.
