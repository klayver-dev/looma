---
name: rr-pr
description: Prepara Pull Requests com título no padrão Conventional Commits e descrição clara em português, a partir dos commits e do diff entre as branches. Use quando pedirem "cria a PR", "abre o pull request", "descrição da PR", "título da PR", "atualiza a PR" ou "/rr-pr". Só publica, edita ou faz push com autorização explícita.
---

# Pull Request

Escreva para quem vai revisar sem ter acompanhado o trabalho. Responda em português brasileiro.

Não crie, edite, feche nem faça merge de PR, e não faça push nem commit, sem autorização explícita. Autorizar uma ação não autoriza as outras.

## 1. Analisar

1. Rode `git status --short` e `git branch --show-current`.
2. Descubra a branch de destino, nesta ordem:
   - a que a pessoa indicou;
   - a convenção escrita no projeto (`CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, `README`);
   - o destino das últimas PRs, com `gh pr list --state merged --limit 10 --json baseRefName,headRefName`;
   - a branch padrão do remoto, com `git remote show origin`.

   Não assuma `main`. Se as fontes discordarem, pergunte.
3. Atualize as referências com `git fetch origin`, que não altera os arquivos. Se falhar, avise que a comparação pode estar desatualizada.
4. Leia os commits e as alterações:
   - `git log --oneline origin/<destino>..HEAD`
   - `git diff --stat origin/<destino>...HEAD`
   - `git diff --name-status origin/<destino>...HEAD`
   - `git diff origin/<destino>...HEAD`
5. Entenda o objetivo. Use o diff como verdade: o histórico pode citar algo que foi desfeito depois.
6. Veja se o repositório tem modelo de PR (`.github/pull_request_template.md` ou `.github/PULL_REQUEST_TEMPLATE/`). Se tiver, siga o modelo e encaixe nele o conteúdo abaixo.
7. Veja se já existe PR para a branch, com `gh pr view`. Se existir, proponha atualizar em vez de criar outra.

Pare e avise se:

- a branch atual for a própria branch de destino: sugira um nome de branch;
- não houver commits a mais que o destino;
- o diff tiver senha, chave ou arquivo `.env`.

Alteração não commitada não entra na PR. Informe nas pendências.

## 2. Título

`<tipo>(<escopo>): <descrição>`

- Tipo em inglês: `feat`, `fix`, `chore`, `docs`, `style`, `refactor`, `test`, `perf`, `build` ou `ci`.
- Escopo opcional, só quando houver um módulo claro. Não invente.
- Descrição em português brasileiro, objetiva, com letra minúscula no começo e sem ponto final.
- Se a PR tiver vários tipos, use o do objetivo principal.
- Se quebrar algo que já funcionava, use `!` antes dos dois-pontos.

Quando a skill `rr-commit` estiver disponível, siga as regras dela.

```
feat(auth): adicionar autenticação com Google
fix(api): corrigir validação de usuários
chore(deps): atualizar dependências
```

Se a PR juntar assuntos independentes, avise e sugira como dividir. A decisão é da pessoa.

## 3. Descrição

Use só as seções que se aplicam. Não deixe seção vazia nem escreva "não se aplica".

```markdown
## Contexto
O problema ou a necessidade que motivou a alteração.

## O que foi feito
- Principais mudanças, pelo efeito no sistema, e não arquivo por arquivo.

## Detalhes técnicos
Decisões que o revisor precisa conhecer: integrações, arquitetura, banco de dados.

## Testes realizados
- Comando ou verificação e o resultado.

## Critérios de validação
1. Passos para o revisor conferir e o resultado esperado.

## Observações
Breaking changes, migrations, variáveis de ambiente e configurações necessárias.

## Checklist
- [x] Item confirmado
- [ ] Item que ainda falta
```

- Se o motivo não aparecer nos commits, no código nem na conversa, pergunte. Não invente o contexto.
- Em "Testes realizados", entra só o que foi executado, com o resultado real. Se nada foi executado, escreva "Nenhum teste foi executado."
- Não afirme que algo funciona sem validação.
- Não repita o título nas seções.
- Destaque os impactos importantes, como mudança de comportamento, de dados ou de permissão.
- Cite tarefa ou issue só se ela existir.
- Cite variável de ambiente pelo nome, sem o valor.
- O tamanho acompanha a mudança: PR pequena tem descrição curta.

### Checklist

Inclua só os itens que fazem sentido para a PR: código revisado, testes executados, validações realizadas, documentação atualizada, migrations verificadas, compatibilidade avaliada e possíveis impactos identificados.

Marque apenas o que tem evidência nesta conversa ou no CI. Na dúvida, deixe desmarcado.

## 4. Apresentar

Mostre, nesta ordem:

1. Título.
2. Branch de origem.
3. Branch de destino e como ela foi identificada.
4. Descrição completa, em um bloco Markdown.
5. Checklist, que já faz parte da descrição.
6. Pendências: alterações não commitadas, commits sem push, testes que faltam e conflitos.

Termine perguntando se pode publicar. Se a branch ainda não estiver no remoto, peça também a autorização do push.

## 5. Publicar

Só depois do sim:

1. Confira `gh auth status`. Sem o `gh`, entregue o texto pronto para colar no GitHub.
2. Faça o push, se autorizado, com `git push -u origin <branch>`. Nunca use `--force` sem pedido explícito.
3. Salve a descrição em um arquivo temporário fora do repositório e crie a PR:

   `gh pr create --base <destino> --head <origem> --title "<título>" --body-file <arquivo>`

   Use `--draft` se a pessoa pedir ou se houver pendência que impeça a revisão.
4. Confira com `gh pr view` e informe o link.

Não ative merge automático, não peça revisores e não coloque labels sem pedido.
