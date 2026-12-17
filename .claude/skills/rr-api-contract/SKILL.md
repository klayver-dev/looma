---
name: rr-api-contract
description: Define, documenta, audita e valida contratos de API entre frontend e backend (respostas, erros, códigos HTTP, paginação, filtros, ordenação, DTOs e tipos), em qualquer tecnologia. Use quando pedirem "contrato da API", "documenta os endpoints", "padroniza os erros", "cria a paginação", "o front não bate com o back", "gera o OpenAPI" ou "/rr-api-contract", e ao criar endpoint, service, DTO, filtro ou ordenação.
---

# Contrato de API

Mantenha a comunicação entre os sistemas previsível, documentada e tipada. O contrato descreve o que a API faz de verdade. Responda em português brasileiro.

## Até onde ir

- Pedido para auditar ou comparar: só leitura.
- Pedido para propor: escreva a proposta no documento, sem mudar código.
- Pedido para implementar: altere só o que foi aprovado.

## Regra principal

Descubra o contrato existente antes de criar ou mudar qualquer coisa. Nunca invente endpoint, campo, tipo, valor nem formato de resposta.

A fonte da verdade, nesta ordem:

1. Comportamento real do backend: rotas, controllers, services, DTOs, schemas e testes.
2. Documentação OpenAPI ou Swagger. Se divergir do código, aponte a divergência.
3. Contrato aprovado, quando o backend ainda não existe.
4. Regras de negócio, como base para **propor** um contrato.

O modo como o frontend consome mostra o que ele espera, não o que a API garante.

Se nada disso responder, pergunte: diga qual contrato encontrou, qual é a dúvida, as alternativas e a que recomenda.

## Processo

1. **Descobrir:** leia as instruções do projeto, o `ARCHITECTURE.md`, se houver, e as fontes acima.
2. **Mapear:** liste cada endpoint com método, caminho, entrada, saída, erros, quem pode chamar e quem consome.
3. **Comparar:** procure diferenças entre backend, documentação e frontend, e entre endpoints parecidos.
4. **Documentar:** registre cada inconsistência com arquivo, linha e efeito.
5. **Propor:** se já houver um padrão válido, siga-o. Só proponha outro se não houver padrão ou se ele causar problema real.
6. **Esclarecer:** pergunte o que for decisão da pessoa. Mudança ampla precisa de aprovação.
7. **Implementar**, quando autorizado: backend, documentação, tipos e consumidores na mesma mudança.
8. **Validar:** veja "Validação".

### Backend que ainda não existe

1. Escreva o contrato como **proposta**, em OpenAPI, a partir das regras de negócio.
2. Cada decisão aponta a regra de origem. O que a regra não diz entra na lista de dúvidas, com recomendação, e não como fato.
3. Proposta não vira implementação antes da aprovação.
4. Depois de aprovado, mocks, tipos e backend seguem o documento.

## Convenções

Use estas apenas onde o projeto não tiver um padrão.

### Sucesso
- Uma só estrutura para todos os endpoints: com envelope, como `{ "data": ... }`, ou sem. Não imponha envelope a uma API que já é consistente sem ele.
- Criação responde 201 com o recurso. Atualização responde 200 com o recurso atualizado. Sem conteúdo responde 204, sem corpo.
- Lista sempre traz os metadados de paginação, no mesmo formato.
- Datas em ISO 8601 com fuso. Campo sem valor vem como `null`, e não some da resposta.
- IDs e enums são estáveis. Texto de tela não serve de valor de enum.

### Erro
Todo erro tem o mesmo formato: código HTTP, código interno estável, mensagem legível, detalhes por campo na validação e identificador da requisição, quando existir.

| HTTP | Quando |
| --- | --- |
| 400 | requisição malformada |
| 401 | sem login ou sessão inválida |
| 403 | com login, mas sem permissão |
| 404 | não existe, ou não pode ser revelado a quem pediu |
| 409 | conflito com o estado atual, como duplicado ou transição inválida |
| 422 | dados bem formados que não passam na validação, se o projeto adotar |
| 429 | limite de requisições |
| 500 | falha interna |

- Escolha entre 400 e 422 para validação e use sempre o mesmo.
- O frontend decide pelo código interno, nunca pelo texto da mensagem.
- Nunca exponha stack trace, SQL, secret nem detalhe da infraestrutura.

### Paginação
- Página e limite para listas com total e salto de página. Cursor para listas grandes, com rolagem contínua ou que mudam enquanto são lidas.
- Documente valor padrão, limite máximo, total e o comportamento de página inexistente.
- Nenhuma coleção que cresce volta sem limite.
- A ordenação precisa de desempate fixo, como o ID, para não repetir nem pular itens.

### Filtros
- Documente nome, tipo, valores aceitos, operador e como os filtros se combinam.
- Um mesmo conceito tem o mesmo nome em todos os endpoints.
- Período com início e fim, dizendo se os limites entram e qual fuso vale.
- Busca textual com tamanho mínimo e máximo.
- Parâmetro desconhecido ou inválido é recusado ou ignorado sempre do mesmo jeito, e isso fica documentado.

### Ordenação
- Campo, direção e padrão documentados.
- Campos aceitos por allowlist no backend. Nunca junte parâmetro do usuário em SQL.

### DTOs e tipos
- Entrada e saída têm DTOs próprios, separados da entidade do banco.
- A saída lista os campos públicos de forma explícita. Nada interno ou sensível.
- O mesmo campo tem o mesmo nome e formato em toda a API.
- Valide no backend sempre. No frontend, use Zod quando ajudar.
- Evite escrever o mesmo tipo em dois lugares. Se houver OpenAPI, avalie gerar os tipos a partir dele, mas não instale o gerador sem autorização.

## Frontend e backend

Confira se os campos batem com os tipos, se cada código HTTP é tratado, se os erros são lidos da mesma forma, se a paginação serve à interface e se filtros e ordenação usam os mesmos nomes.

O frontend não cria propriedade fictícia para encaixar uma resposta desconhecida. Se precisar transformar, use uma função de adaptação explícita, junto do service.

## Mudanças

Antes de mudar, liste quem consome e classifique:

- **Compatível:** campo opcional novo na entrada, campo novo na saída, endpoint novo. Valor novo em enum pode quebrar quem não o espera: confira os consumidores.
- **Incompatível:** remover ou renomear campo, mudar tipo, tornar obrigatório, mudar código HTTP ou significado.

Mudança incompatível precisa de aprovação e de um plano: versão nova ou período com os dois formatos, aviso, atualização dos consumidores e remoção do antigo.

## Documentação

Se o projeto não tiver um lugar definido, use OpenAPI em um arquivo só. Documente endpoints, métodos, parâmetros, headers, DTOs, respostas, erros, autenticação, permissões, paginação, filtros e ordenação, com exemplos fictícios.

Deixe claro se o documento é proposta, aprovado ou implementado.

## Validação

Execute o que existir e diga o que não deu para executar:

- sintaxe do documento e referências internas;
- schemas de entrada, com dados válidos e inválidos;
- formato das respostas e códigos HTTP, por teste contra a API;
- erros, paginação, filtros e ordenação, inclusive nos limites;
- tipos do frontend contra o contrato.

Conferir o documento não é validar a API. Só diga que o contrato está validado se a API respondeu conforme ele.

Segurança a fundo é assunto da `rr-security`. Aqui, aponte só o que aparecer no contrato, como campo sensível na resposta.

## Resposta

```markdown
## Resumo
O que foi analisado e a situação do contrato: proposta, aprovado ou implementado.

## Contrato
Endpoints e convenções, ou o link do documento.

## Inconsistências
- **Local**, o que diverge, o efeito e a correção recomendada.

## Dúvidas
O que a pessoa precisa decidir, com alternativas e recomendação.

## Impacto
Consumidores afetados e se a mudança é compatível.

## Validação
O que foi executado, o resultado e o que não foi verificado.
```

Omita as seções que não se aplicam. Não faça commit nem push sem autorização explícita.
