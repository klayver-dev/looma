# Contrato da API do Looma

**Situação:** aprovado em 16/12/2026. A API ainda não existe: nada aqui foi testado contra ela.

- [openapi.json](openapi.json) é o contrato completo: campos, tipos, erros e regras de cada endpoint. Se este texto divergir dele, vale o `openapi.json`.
- As regras de negócio continuam em [docs/regras](../regras/README.md). Cada endpoint cita os códigos de onde saiu.
- Telas, tipos e backend seguem este contrato. Para mudar, atualize primeiro o `openapi.json` e veja quem usa.

## Decisões aprovadas

Pontos que as regras não respondiam ou em que se contradiziam. Vale a coluna "Decisão". As que são regra de negócio também estão em `docs/regras`.

### Mudam o desenho

| Nº | Dúvida | Alternativas | Decisão |
| --- | --- | --- | --- |
| 1 | Como o navegador guarda o login? | cookie protegido; token guardado pelo código da tela | Cookie protegido, criado pela API. O código da página não consegue ler, o que reduz o estrago de um ataque. Exige o site e a API no mesmo domínio principal, como `app.` e `api.` |
| 2 | Alguém cadastra o e-mail de outra pessoa com uma senha, e depois a dona entra com o Google. O que acontece com a senha antiga? `ACE-14` junta as duas contas, e o e-mail ainda não é confirmado. | manter; apagar a senha e as sessões antigas; confirmar o e-mail já na primeira versão | Apagar a senha e encerrar as sessões antigas no primeiro login com Google. Manter deixaria a outra pessoa entrando na conta |
| 3 | O admin pode iniciar a tarefa de outra pessoa? `FLX-02` diz que ele move para qualquer status, mas a tabela de níveis diz que só inicia as próprias. | pode; não pode | Não pode. A tabela de níveis é decisão sua, e `FLX-02` é só proposta |
| 4 | De quem é o projeto pessoal? Só o admin cria projeto, e o pessoal só aparece para o dono. | sempre de quem cria; o admin cria para um dev | Sempre de quem cria. Na prática, só admin terá projeto pessoal |
| 5 | Ao tirar alguém do time, o que acontece com as tarefas pessoais? Elas não podem ser transferidas (`PES-18`). | ficam guardadas; são apagadas | Ficam guardadas, invisíveis, e voltam se a pessoa voltar (`ACE-16`) |
| 6 | E as tarefas ainda não aprovadas dessa pessoa? `APR-04` impede transferir antes de aprovar. | entram na troca; ficam com ela | Entram na troca, como exceção. Se ela também criou a tarefa, o admin passa a poder corrigir e reenviar |

### Detalhes

| Nº | Dúvida | Decisão |
| --- | --- | --- |
| 7 | O limite da foto de perfil não está nas regras. | PNG, JPG ou WebP, até 2 MB, igual à logo do projeto |
| 8 | Em que formato a descrição da tarefa é guardada? | Markdown, sem HTML. Aceita tudo de `TAR-15` e é mais seguro |
| 9 | O admin pode alterar o tempo com a tarefa contando? | Não. Só com o tempo parado, para os valores não brigarem |
| 10 | Reabrir vale para tarefa cancelada? | Sim, e volta para A fazer |
| 11 | O dev pode ver os nomes de todos os clientes? | Sim, porque ele filtra por cliente (`TEL-07`) |
| 12 | Em quantos erros o código de recuperação é bloqueado? | 5. Com 6 números, sem limite daria para adivinhar |
| 13 | A camada `[V2]` continua? É a decisão 59. | Continua em aberto, sem travar nada: o contrato aceita os dois casos, porque a lista de camadas vem da API |

A senha de 6 caracteres (`ACE-22`) foi mantida porque é decisão sua. É curta para um sistema aberto na internet: 8 ou mais seria mais seguro. Sem mudar a regra, a proteção depende do limite de tentativas no login.

## Convenções

### Geral

- Endereço base com versão: `/v1`. Mudança que quebra quem usa vira `/v2`.
- JSON em UTF-8. Nomes e códigos em inglês, textos para exibir em português.
- Campo de saída sempre vem, com `null` quando não há valor. Campo desconhecido na entrada é recusado.
- Data e hora em UTC, como `2026-12-16T20:20:00Z`. Dia sem hora, como `2026-12-16`, usa o fuso de São Paulo, inclusive para fechar dia, semana e mês.
- Duração em segundos.
- Tarefa é identificada pelo número, como `/tasks/42`. O restante usa UUID.
- O time vem da sessão, e não do endereço. Assim, dá para ter outros times no futuro (`ACE-13`) sem mudar os endpoints.

### Sucesso

| Caso | Resposta |
| --- | --- |
| Um item | o próprio objeto, sem envelope |
| Lista paginada | `{ "items": [], "pagination": { "page", "pageSize", "totalItems", "totalPages" } }` |
| Lista contínua: entregas, avisos e histórico | `{ "items": [], "nextCursor": null }` |
| Lista pequena e limitada, como status e camadas | um array |
| Criação | 201 com o objeto |
| Sem conteúdo | 204 sem corpo |

### Permissões

- O servidor confere cada ação. `allowedActions` só ajuda a tela a mostrar os botões certos.
- Quem não pode saber que algo existe recebe 404, como na tarefa pessoal de outra pessoa. Quem vê, mas não pode fazer, recebe 403.
- O tempo de outra pessoa vem como `null` para o dev (`TMP-13`).

### Paginação

`page` começa em 1 e `pageSize` aceita 10, 25, 50 ou 100, com padrão 10 (`VIS-13`). Página depois da última devolve a lista vazia com os totais.

### Filtros

- Filtros diferentes se somam. O mesmo filtro repetido vale como "ou": `?type=bug&type=feature`.
- Período inclui o primeiro e o último dia.
- Filtro desconhecido ou inválido responde 400 `INVALID_QUERY`.
- O filtro da tabela (`VIS-12`) usa `condition=campo:operador:valor`, até 10 vezes, e `match=all` ou `match=any`. Ele se soma aos demais filtros. Os campos aceitos são os mesmos de `sort` em cada endpoint.

| Tipo do campo | Operadores |
| --- | --- |
| Texto | `contains`, `notcontains`, `eq` |
| Número | `eq`, `gt`, `lt` |
| Opção, com o ID ou o código como valor | `eq`, `neq` |
| Data | `from`, `until`, `on` |

Exemplo: `?condition=points:gt:3&condition=type:eq:bug&match=any`

### Ordenação

`sort=-points&sort=name` ordena por pontos, do maior para o menor, e depois por nome. Só vale o que está listado em cada endpoint. Sem `sort`, as tarefas seguem `TEL-25`.

### Erros

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Confira os campos destacados.",
    "fields": [
      { "field": "name", "code": "TOO_SHORT", "message": "O nome precisa ter pelo menos 15 caracteres." }
    ],
    "requestId": "req_exemplo"
  }
}
```

A tela decide pelo `code`, nunca pelo texto. 400 é requisição malformada, e 422 é campo inválido.

| HTTP | Código | Quando |
| --- | --- | --- |
| 400 | `MALFORMED_REQUEST` | JSON ou parâmetro fora do formato |
| 400 | `INVALID_QUERY` | filtro, ordenação ou página não aceitos |
| 401 | `UNAUTHENTICATED` | sem sessão ou sessão vencida |
| 401 | `INVALID_CREDENTIALS` | e-mail ou senha incorretos, sem dizer qual |
| 403 | `FORBIDDEN` | a pessoa vê o recurso, mas não pode fazer a ação |
| 403 | `INVALID_ORIGIN` | requisição de escrita vinda de outra origem |
| 403 | `NO_TEAM` | pessoa sem time (ACE-03) |
| 404 | `NOT_FOUND` | não existe, ou a pessoa não pode saber que existe |
| 409 | `EMAIL_IN_USE` | e-mail já cadastrado (ACE-02) |
| 409 | `NAME_IN_USE` | nome repetido (PRJ-04, FLX-19) |
| 409 | `LAST_ADMIN` | o time ficaria sem admin (PES-14) |
| 409 | `REASSIGN_REQUIRED` | há tarefas pendentes sem novo responsável (PES-19) |
| 409 | `ALREADY_MEMBER` | a pessoa já está no time |
| 409 | `INVITATION_EXISTS` | já há convite sem resposta |
| 409 | `INVITATION_CLOSED` | convite cancelado ou respondido |
| 409 | `HAS_HISTORY` | não pode ser apagado porque tem histórico (ACE-19, PRJ-07) |
| 409 | `ARCHIVED` | projeto ou cliente arquivado (PRJ-05) |
| 409 | `ALREADY_RELEASED` | versão já lançada |
| 409 | `INVALID_TRANSITION` | a ação não vale no status atual |
| 409 | `TASK_DONE` | tarefa concluída não permite a mudança (TAR-12, PTS-07) |
| 409 | `PERSONAL_TASK` | não se aplica a tarefa pessoal (PES-18) |
| 409 | `INACTIVE_PERSON` | pessoa fora do time não recebe tarefa (PES-10) |
| 409 | `FIXED_STATUS` | status inicial não pode ser apagado (FLX-15) |
| 409 | `EMAIL_NOT_REGISTERED` | o e-mail convidado não tem cadastro (ACE-08) |
| 413 | `FILE_TOO_LARGE` | arquivo acima do limite |
| 415 | `UNSUPPORTED_FILE` | tipo de arquivo não aceito, conferido pelo conteúdo |
| 422 | `VALIDATION_ERROR` | campos inválidos, listados em `fields` |
| 422 | `INVALID_CURRENT_PASSWORD` | senha atual incorreta |
| 422 | `INVALID_CODE` | código errado, vencido ou já usado (ACE-25) |
| 429 | `RATE_LIMITED` | muitas tentativas; ver `Retry-After` |
| 500 | `INTERNAL_ERROR` | falha interna, sem detalhes |

### Segurança que a API precisa garantir

- Aceitar escrita só da origem do Looma, porque o login fica em cookie.
- Limitar tentativas de login, cadastro, código de recuperação, upload e exportação.
- Guardar senhas com Argon2id.
- Conferir o tipo do arquivo pelo conteúdo e entregar imagem só a quem pode ver.
- No CSV, neutralizar texto que começa com `=`, `+`, `-` ou `@`, para a planilha não executar como fórmula.
- Cadastro com e-mail repetido responde `EMAIL_IN_USE`, o que revela que a conta existe. Sem confirmação por e-mail, não há como evitar, só limitar as tentativas.

## Nomes

| No Looma | No contrato |
| --- | --- |
| Aguardando aprovação, Recusada | `pending_approval`, `rejected` |
| A fazer, Iniciada | `todo`, `in_progress` |
| Concluída, Cancelada | `done`, `canceled` |
| Feature, Melhoria, Bug, Ajuste | `feature`, `improvement`, `bug`, `adjustment` |
| Alta, Média, Baixa | `high`, `medium`, `low` |
| SP, Camada, Responsável | `points`, `layer`, `assignee` |
| Foguinho | `streak` |

## Endpoints

São 90. Em todos, quem está sem time só alcança a própria conta, os convites e os avisos.

### Conta e acesso

| Endpoint | O que faz | Quem pode |
| --- | --- | --- |
| `POST /auth/register` | Criar conta | Sem login |
| `POST /auth/login` | Entrar com e-mail e senha | Sem login |
| `POST /auth/logout` | Sair | Qualquer pessoa logada |
| `GET /auth/google` | Começar o login com Google | Sem login |
| `GET /auth/google/callback` | Retorno do Google | Sem login |
| `POST /auth/password-recovery` | Pedir código de recuperação | Sem login |
| `POST /auth/password-recovery/verify` | Conferir o código | Sem login |
| `POST /auth/password-recovery/reset` | Criar nova senha | Sem login |
| `GET /me` | Quem está logado | Qualquer pessoa logada |
| `PATCH /me` | Mudar nome e WhatsApp | Qualquer pessoa logada |
| `PUT /me/avatar` | Trocar a foto | Qualquer pessoa logada |
| `DELETE /me/avatar` | Tirar a foto | Qualquer pessoa logada |
| `PUT /me/password` | Trocar ou criar a senha | Qualquer pessoa logada |
| `PUT /me/preferences` | Salvar a aparência | Qualquer pessoa logada |
| `GET /me/invitations` | Convites recebidos | Qualquer pessoa logada |
| `POST /me/invitations/{invitationId}/accept` | Aceitar convite | Qualquer pessoa logada |
| `POST /me/invitations/{invitationId}/decline` | Recusar convite | Qualquer pessoa logada |

### Time

| Endpoint | O que faz | Quem pode |
| --- | --- | --- |
| `GET /team/members` | Pessoas do time | Quem está no time |
| `GET /team/members/stats` | Pessoas com números | Admin |
| `GET /team/members/stats/export` | Exportar o time | Admin |
| `GET /team/members/{personId}/analysis` | Análise da pessoa | Admin |
| `PATCH /team/members/{personId}` | Mudar o nível | Admin |
| `GET /team/members/{personId}/removal` | Ver o que fica pendente | Admin |
| `POST /team/members/{personId}/removal` | Tirar do time | Admin |
| `GET /team/candidates` | Cadastrados sem time | Admin |
| `DELETE /team/candidates/{personId}` | Apagar cadastro | Admin |
| `GET /team/invitations` | Convites sem resposta | Admin |
| `POST /team/invitations` | Convidar | Admin |
| `DELETE /team/invitations/{invitationId}` | Cancelar convite | Admin |

### Clientes e projetos

| Endpoint | O que faz | Quem pode |
| --- | --- | --- |
| `GET /clients` | Clientes | Quem está no time |
| `POST /clients` | Cadastrar cliente | Admin |
| `PATCH /clients/{clientId}` | Editar ou arquivar cliente | Admin |
| `DELETE /clients/{clientId}` | Excluir cliente | Admin |
| `GET /projects` | Projetos para escolher | Quem está no time |
| `POST /projects` | Criar projeto | Admin |
| `GET /projects/stats` | Projetos com números | Admin |
| `GET /projects/{projectId}` | Um projeto | Admin |
| `PATCH /projects/{projectId}` | Editar ou arquivar projeto | Admin |
| `DELETE /projects/{projectId}` | Excluir projeto | Admin |
| `PUT /projects/{projectId}/logo` | Trocar a logo | Admin |
| `DELETE /projects/{projectId}/logo` | Tirar a logo | Admin |
| `GET /projects/{projectId}/analysis` | Análise de entrega | Admin |
| `GET /projects/{projectId}/versions` | Versões do projeto | Quem está no time |
| `POST /projects/{projectId}/versions` | Criar versão | Admin |
| `POST /projects/{projectId}/versions/{version}/release` | Marcar como lançada | Admin |

### Tarefas

| Endpoint | O que faz | Quem pode |
| --- | --- | --- |
| `GET /tasks` | Listar tarefas | Quem está no time |
| `POST /tasks` | Criar tarefa | Quem está no time |
| `GET /tasks/counts` | Quantidade por status | Quem está no time |
| `GET /tasks/next-number` | Próximo ID provável | Quem está no time |
| `GET /tasks/export` | Exportar tarefas | Admin |
| `GET /tasks/{number}` | Ver tarefa | Quem está no time |
| `PATCH /tasks/{number}` | Editar tarefa | Quem está no time; dev só a que criou, até ela ser concluída ou cancelada |
| `DELETE /tasks/{number}` | Excluir tarefa | Admin |
| `POST /tasks/{number}/approve` | Aprovar | Admin |
| `POST /tasks/{number}/reject` | Recusar com motivo | Admin |
| `POST /tasks/{number}/resubmit` | Reenviar para aprovação | Quem está no time; quem criou a tarefa, ou o admin se essa pessoa saiu do time |
| `POST /tasks/{number}/start` | Iniciar | Quem está no time; o responsável |
| `POST /tasks/{number}/finish` | Finalizar | Quem está no time; o responsável ou o admin |
| `POST /tasks/{number}/reopen` | Reabrir | Admin |
| `POST /tasks/{number}/cancel` | Cancelar | Admin |
| `PUT /tasks/{number}/status` | Trocar de status | Quem está no time; o responsável ou o admin |
| `POST /tasks/{number}/transfer` | Transferir | Quem está no time; o responsável ou o admin |
| `POST /tasks/{number}/branch` | Copiar a branch | Quem está no time; o responsável ou o admin |
| `PUT /tasks/{number}/pull-requests` | Corrigir links das PRs | Quem está no time; o responsável ou o admin |
| `PUT /tasks/{number}/time` | Alterar o tempo | Admin |
| `GET /tasks/{number}/history` | Histórico | Quem está no time |

### Arquivos

| Endpoint | O que faz | Quem pode |
| --- | --- | --- |
| `POST /files/images` | Enviar imagem da descrição | Quem está no time |
| `GET /files/{fileId}` | Abrir arquivo | Qualquer pessoa logada |

### Painéis

| Endpoint | O que faz | Quem pode |
| --- | --- | --- |
| `GET /dashboard` | Dashboard | Quem está no time |
| `GET /deliveries` | Entregas da aba PRs | Quem está no time |
| `GET /deliveries/days` | Dias com entrega | Quem está no time |
| `GET /ranking` | Ranking | Quem está no time |
| `GET /points/summary` | Totais de pontos | Quem está no time |
| `GET /time/summary` | Análise do tempo | Quem está no time; dev só os próprios dados |
| `GET /time/tasks` | Tempo por tarefa | Quem está no time; dev só os próprios dados |
| `GET /time/tasks/export` | Exportar o tempo | Quem está no time; dev só os próprios dados |

### Avisos

| Endpoint | O que faz | Quem pode |
| --- | --- | --- |
| `GET /notifications` | Avisos | Qualquer pessoa logada |
| `GET /notifications/unseen-count` | Avisos não vistos | Qualquer pessoa logada |
| `POST /notifications/seen` | Marcar como vistos | Qualquer pessoa logada |

### Configurações

| Endpoint | O que faz | Quem pode |
| --- | --- | --- |
| `GET /statuses` | Status | Quem está no time |
| `POST /statuses` | Criar status | Admin |
| `PATCH /statuses/{statusId}` | Mudar nome e cor | Admin |
| `DELETE /statuses/{statusId}` | Apagar status criado | Admin |
| `GET /layers` | Camadas | Quem está no time |
| `POST /layers` | Acrescentar camada | Admin |
| `GET /settings/streak` | Meta do foguinho | Admin |
| `PUT /settings/streak` | Mudar a meta | Admin |
| `GET /settings/days-off` | Feriados e férias | Admin |
| `POST /settings/days-off` | Adicionar folga | Admin |
| `DELETE /settings/days-off/{dayOffId}` | Remover folga | Admin |

## Fora do contrato

- **Integrações:** só o Claude conecta (`INT-01`), com as chaves de `/me/access-keys`. A conversa dele com o Looma usa `/mcp`, que segue o protocolo MCP e fica fora deste contrato. As demais (`CFG-10`) ainda não usam a API.
- **Confirmação da conta por código:** ficou para depois, em [10-acesso.md](../regras/10-acesso.md).
- **Primeiro admin:** é definido na instalação (`ACE-11`), sem endpoint.
