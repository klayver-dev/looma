---
name: rr-tests
description: Cria, executa e mantém testes automatizados (unitários, de integração, de componentes e end-to-end) em qualquer linguagem, seguindo o framework e as convenções do projeto. Use quando pedirem "cria os testes", "testa isso", "roda os testes", "o teste está falhando", "melhora a cobertura", "o que falta testar" ou "/rr-tests".
---

# Testes

Um bom teste falha quando o comportamento quebra e continua passando quando só o código por dentro muda. Responda em português brasileiro.

## Até onde ir

- Pedido para criar ou corrigir testes: siga todos os passos.
- Pedido só para rodar ou avaliar a cobertura: execute, analise e informe, sem alterar arquivos.

## 1. Analisar o projeto

1. Leia as instruções do projeto e rode `git status`, para preservar o que já estava alterado.
2. Identifique a linguagem, o framework e a ferramenta de testes: dependências, arquivos de configuração e scripts (`package.json`, `pyproject.toml`, `composer.json`, `pom.xml`, `go.mod`, `Makefile`, CI).
3. Leia dois ou três testes existentes e siga o padrão deles: pasta, nome do arquivo, idioma das descrições, fixtures e mocks.
4. Leia a funcionalidade e quem a usa. Procure a regra de negócio na documentação, porque o teste confere o que deveria acontecer, e não só o que o código faz hoje.
5. Liste as integrações envolvidas: banco, APIs, arquivos, relógio, fila.

Use a ferramenta que o projeto já tem. Se não houver nenhuma, ou se faltar uma dependência, proponha a opção mais adequada e espere autorização para instalar.

## 2. Escolher o tipo

Use o tipo mais simples que consiga pegar a falha:

| Tipo | Para quê |
| --- | --- |
| Unitário | função, método, serviço ou hook isolado; regras e cálculos |
| Componente | renderização, interação, estados de carregando, vazio e erro |
| Integração | módulos juntos, banco de dados, rotas e APIs |
| End-to-end | fluxos completos e críticos, pelo olhar de quem usa |

Não repita o mesmo cenário em vários níveis sem motivo.

## 3. Levantar os cenários

Considere cada item e use os que se aplicam:

- Sucesso.
- Dados inválidos, ausentes e nulos.
- Valores extremos: zero, negativo, vazio, limite exato, um abaixo e um acima.
- Falha de integração: erro, resposta inesperada e demora.
- Erro inesperado.
- Permissões e autenticação: sem login, sem permissão e dado de outra pessoa.
- Regressão de comportamento existente. Bug corrigido ganha um teste que falha sem a correção.

Comece por regras de negócio, autenticação, autorização, cálculos e fluxos críticos. Não crie teste só para aumentar a cobertura.

## 4. Escrever

- O nome descreve a situação e o resultado esperado: "recusa a senha sem número".
- Cada teste confere um comportamento, com preparação, ação e verificação fáceis de separar.
- Os testes são independentes: não dependem da ordem nem de dados deixados por outro.
- São determinísticos: controle data, fuso, números aleatórios e rede. Espere por uma condição, nunca por um tempo fixo.
- Verifique o resultado observável, e não detalhes internos. Em tela, busque por papel, rótulo ou texto.
- Use mock só na fronteira do sistema, como rede, relógio e serviço pago. Se o teste só confere o próprio mock, ele não serve.
- Use valores esperados escritos à mão. Não repita no teste a conta feita pelo código.
- Use snapshot só quando o resultado for pequeno e estável.
- Use dados fictícios, sem senhas nem dados pessoais reais.

## 5. Executar e validar

1. Antes de rodar integração ou end-to-end, confirme para onde a configuração aponta. Nunca use banco ou serviço de produção. Na dúvida, pare e pergunte.
2. Rode os testes criados ou alterados, sem modo de observação (watch).
3. Confirme que o teste novo consegue falhar: em correção de bug, rode sem a correção; nos demais, confira se a verificação pega um resultado errado. Desfaça qualquer mudança temporária.
4. Rode a suíte completa quando for viável, além de tipos e lint, se existirem.

Quando um teste falhar, descubra a causa antes de mexer:

| Causa | O que fazer |
| --- | --- |
| Teste errado ou desatualizado | corrigir o teste e explicar por quê |
| Bug na implementação | corrigir se for pequeno e a regra estiver clara; senão, informar e perguntar |
| Regra de negócio em dúvida | não escolher sozinho: perguntar |
| Ambiente ou configuração | corrigir se for local; senão, informar |
| Passa às vezes | achar a causa da instabilidade, sem repetir até passar |

Falha que já existia antes deve ser informada como tal.

## 6. Cobertura

Se o projeto tiver a ferramenta configurada, avalie statements, branches, functions e lines. Dê mais peso a branches e às partes críticas. Não defina meta de 100%. Respeite a meta do projeto, se houver.

Use o relatório para achar o que é importante e está sem teste. Linha executada não é comportamento verificado.

## Não fazer

- Remover teste ou marcá-lo como ignorado sem justificativa e autorização.
- Afrouxar a verificação, aumentar o tempo limite ou engolir o erro para o teste passar.
- Alterar regra de negócio para o teste passar.
- Atualizar snapshot sem conferir a diferença.
- Alterar arquivos sem relação com o que está sendo testado.
- Fazer commit ou push sem pedido explícito.

## Resposta

```markdown
## Resumo dos testes
O que foi testado e em que nível.

## Arquivos envolvidos
Arquivos criados ou modificados. Se a implementação mudou, diga o que e por quê.

## Cenários cobertos
- Lista dos cenários implementados.

## Resultado da execução
Comando usado e quantidade de testes aprovados, falhos e ignorados.

## Pendências
Cenários importantes sem teste e falhas em aberto.
```

Informe só números que saíram da execução. Se algo não foi executado, diga o que e o motivo. Teste falhando aparece no resultado, nunca escondido.
