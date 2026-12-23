# Arquitetura

Padrão oficial de organização do código. Vale para toda implementação e é lido pela skill `rr-maestro` antes de ela começar.

As seções 1 a 9 valem para qualquer projeto React, Next.js, React Native ou Expo. A seção 10 descreve a situação deste projeto e muda de um para outro.

**Quando houver conflito**, vale esta ordem:

1. Pedido explícito da pessoa na conversa.
2. Regras técnicas do framework, na versão instalada.
3. Este documento.
4. Padrão já usado no código.

Conflito entre este documento e o que já existe deve ser informado, não resolvido em silêncio.

## 1. Camadas

O código é organizado por responsabilidade (Layer-Based Architecture). Não existe pasta `features/`.

| Pasta | O que guarda |
| --- | --- |
| `app/` ou `pages/` | páginas e rotas, no formato do framework |
| `components/` | componentes reutilizáveis |
| `components/ui/` | componentes básicos, como botão, campo e modal |
| `components/layout/` | header, sidebar, footer e estruturas visuais |
| `components/common/` | componentes compartilhados, montados com os básicos |
| `services/` | comunicação com o backend, por domínio |
| `hooks/` | hooks personalizados |
| `contexts/` | estado global com Context API, quando necessário |
| `schemas/` | validações com Zod |
| `types/` | tipagens TypeScript |
| `utils/` | funções auxiliares puras |
| `lib/` | configuração de bibliotecas |
| `styles/` | estilos globais |
| `assets/` | imagens, fontes e recursos estáticos |

Crie a pasta só quando houver o primeiro arquivo dela. Não deixe pasta vazia.

### Quem pode usar quem

```text
app / pages → components → hooks → services → services/api → backend
```

- A dependência segue o sentido das setas. Um service não importa hook, componente nem página.
- `types`, `schemas`, `utils` e `lib` podem ser usados por qualquer camada e não importam `components`, `hooks` nem páginas.
- `components/ui` não conhece regra de negócio, hook de dados nem service.
- A página monta a tela: lê parâmetros, escolhe os componentes e trata o layout. Regra e acesso a dados ficam fora dela.

## 2. Adaptação por framework

As responsabilidades são as mesmas. O que muda é o lugar de alguns arquivos.

| Framework | Rotas | Estilos e recursos |
| --- | --- | --- |
| React.js | `src/pages/`, com o roteador do projeto | `src/styles/` e `src/assets/` |
| Next.js (App Router) | `app/` ou `src/app/` | `globals.css` onde o projeto já o mantém; arquivos servidos por URL em `public/`, na raiz |
| React Native | telas em `src/pages/`, ou na pasta que o projeto já usa | `src/assets/`; tema no lugar de CSS |
| Expo com Expo Router | `app/` ou `src/app/` | `assets/` na raiz ou em `src/`, conforme o projeto |

- Nomes exigidos pelo framework, como `page.tsx`, `layout.tsx` e `_layout.tsx`, não mudam.
- Não mova uma estrutura que funciona só para igualar a tabela.
- **Next.js:** componente é de servidor por padrão. Use `"use client"` só onde houver estado, evento ou hook, e no menor componente possível. O componente de servidor não usa hook: busca dados chamando o service, nunca direto na página.
- Consulte a documentação da versão instalada antes de usar uma API do framework.

## 3. Services

Toda comunicação com o backend passa por `services/`. Página, componente e hook não chamam `fetch` nem Axios diretamente.

```text
services/
├── api/
│   └── api-client.ts
├── auth/
│   └── auth-service.ts
└── users/
    └── users-service.ts
```

- Cada domínio tem a sua pasta e o seu service. As pastas do exemplo são ilustrativas: crie as dos domínios reais do projeto.
- `services/api/` guarda o API Client: endereço base, cabeçalhos, autenticação, tempo limite e tratamento comum de erros. Nada disso se repete nos domínios.
- Use Axios como cliente HTTP quando o projeto o adotar.
- O endereço da API vem de variável de ambiente. Segredo nunca vai em variável exposta ao navegador ou ao aplicativo.
- Requisição e resposta são tipadas. Não use `any`.
- O service devolve os dados já extraídos da resposta e não mostra mensagem na tela.
- Não invente endpoint, campo nem formato de resposta. Sem contrato definido, pergunte.

```ts
// services/users/users-service.ts (rota ilustrativa)
import { apiClient } from "@/services/api/api-client";
import type { User } from "@/types/user";

export async function getUser(id: string): Promise<User> {
  const { data } = await apiClient.get<User>(`/users/${id}`);
  return data;
}
```

## 4. Hooks e dados remotos

TanStack Query é o padrão para dados que vêm do backend. Esses dados ficam no cache dela, e não são copiados para contexto nem para estado local.

```text
hooks/
└── users/
    ├── users-query-keys.ts
    ├── use-users-queries.ts
    └── use-users-mutations.ts
```

- **Queries** leem dados. **Mutations** alteram dados. **Query keys** ficam em um arquivo por domínio, sem texto solto espalhado.
- O hook chama o service. Nunca repete a requisição HTTP.
- A mutation atualiza ou invalida as chaves afetadas.
- Quem usa o hook trata carregando, erro e vazio.
- Hook sem relação com dados remotos fica direto em `hooks/`.

```ts
// hooks/users/users-query-keys.ts
export const usersQueryKeys = {
  all: ["users"] as const,
  detail: (id: string) => [...usersQueryKeys.all, "detail", id] as const,
};
```

```ts
// hooks/users/use-users-queries.ts
import { useQuery } from "@tanstack/react-query";
import { getUser } from "@/services/users/users-service";
import { usersQueryKeys } from "./users-query-keys";

export function useUser(id: string) {
  return useQuery({
    queryKey: usersQueryKeys.detail(id),
    queryFn: () => getUser(id),
  });
}
```

**Onde guardar cada estado**

| Estado | Lugar |
| --- | --- |
| Dados do backend | TanStack Query |
| Formulário | React Hook Form |
| Filtro, aba e página que devem ir no link | URL |
| Só de um componente | estado local |
| Usado em muitas telas, como sessão e tema | `contexts/` |

## 5. Formulários, validação e tipos

- Formulário usa React Hook Form com um schema Zod de `schemas/`.
- Quando existe schema, o tipo vem dele com `z.infer`. Não escreva o mesmo tipo duas vezes.
- `types/` guarda os contratos da API e os tipos compartilhados. Tipo usado em um arquivo só fica nele.
- A validação na tela ajuda quem preenche, mas não substitui a do backend.

## 6. Tecnologias e nomes

TypeScript, Axios, TanStack Query, Zod, React Hook Form, ESLint e Prettier.

Essas são as escolhas preferenciais. Respeite o que o projeto já usa e não instale nem troque biblioteca sem autorização.

- Importe com o alias `@/`. Caminho relativo só para arquivo da mesma pasta.
- Arquivos e pastas em kebab-case: `task-card.tsx`, `use-tasks-queries.ts`.
- Dentro do código: componentes e tipos em PascalCase, funções e variáveis em camelCase, hooks começando com `use`.
- Não crie `index.ts` só para reexportar, a menos que o projeto já faça assim.

## 7. Mocks e dados temporários

Enquanto não houver backend, o mock imita o service e nunca fica dentro de página ou componente. Assim, a troca pelo real acontece em um lugar só. Marque o arquivo no nome, como `users-service.mock.ts`. O formato imitado precisa estar definido: se não estiver, pergunte.

Quando a integração real de um domínio estiver concluída, a limpeza faz parte da mesma tarefa:

1. Confirme que o service real funciona nos casos que o mock atendia.
2. Procure as referências ao mock, inclusive em testes e configurações.
3. Troque todas pelo service real.
4. Remova os mocks, os dados fictícios, as funções e services de simulação e as constantes que só alimentavam os mocks.
5. Procure de novo para garantir que nenhuma página ou componente depende de dado fictício.
6. Rode tipos, lint, testes e build.

**Não remova:**

- constantes legítimas, como configurações, permissões, rotas e regras de negócio;
- mocks e fixtures usados por testes automatizados;
- mocks de domínios que ainda não foram integrados.

Antes de excluir qualquer arquivo, verifique quem o usa. Se não der para ter certeza de que é temporário, pergunte.

## 8. Dúvidas

Dúvida relevante é perguntada antes da decisão. Vale para arquitetura, regra de negócio, estrutura, comportamento esperado, integração com o backend e qualquer escolha que possa comprometer o projeto.

Não invente requisitos, endpoints, campos, comportamentos nem decisões técnicas.

Ao perguntar:

- explique o motivo da dúvida;
- apresente alternativas, quando houver;
- recomende uma, com a justificativa técnica;
- seja objetivo e junte as dúvidas relacionadas;
- não repita o que já foi respondido na conversa, neste documento ou na documentação do projeto.

Detalhe que este documento, o código ou a documentação já respondem não é dúvida: siga o que está definido.

Decisão tomada sobre arquitetura entra neste arquivo. Regra de negócio entra na documentação de regras.

## 9. Conferência

Antes de encerrar uma implementação:

- [ ] Cada arquivo está na camada certa e não há pasta `features/`.
- [ ] Nenhuma página, componente ou hook faz requisição HTTP direta.
- [ ] Os hooks de dados usam services e query keys do domínio.
- [ ] Requisições e respostas estão tipadas, sem `any`.
- [ ] Nenhum endpoint ou campo foi inventado.
- [ ] Nomes em kebab-case e imports com `@/`.
- [ ] Não sobrou mock de domínio já integrado.
- [ ] Nenhuma dependência entrou sem autorização.

## 10. Este projeto: Looma

**Framework:** Next.js com App Router, em `src/`. O alias `@/` aponta para `src/`. Leia o `AGENTS.md`: esta versão do Next.js tem mudanças, e a documentação certa está em `node_modules/next/dist/docs/`.

**Regras de negócio:** `docs/regras/`. Só as de origem "Atual" ou "Decidida" estão confirmadas. "Proposta" que mude o resultado precisa ser perguntada antes.

### Já existe e fica como está

- `src/components/ui/`: gerado pelo shadcn, configurado em `components.json`.
- `src/lib/utils.ts`: guarda o `cn` no caminho que o shadcn espera. As outras funções auxiliares vão em `src/utils/`.
- `src/app/globals.css`: estilos globais, no caminho que o shadcn usa. Não criar `src/styles/` para isso.
- `public/img/`: logo e imagens servidas por URL.

### Tecnologias

| Tecnologia | Situação |
| --- | --- |
| TypeScript, ESLint, Prettier, Axios, TanStack Query, Zod, React Hook Form | instaladas |

O Zustand foi removido em 16/12/2026: o estado global usa Context API.

### Backend

Decidido em 16/12/2026: o backend é uma **API separada**, fora deste projeto. Fica na pasta `back`, ao lado desta: NestJS, Prisma e PostgreSQL.

- Este projeto não acessa banco de dados e não guarda regra de negócio de servidor.
- Toda comunicação passa por `src/services/`, com o API Client apontando para o endereço da API.
- Os mocks foram removidos em 17/12/2026, a pedido, antes da integração. Sem a API no ar, as telas mostram erro ao carregar.
- O site repassa `/v1` para a API (`rewrites` no `next.config.ts`), no endereço de `API_INTERNAL_URL`. Assim, os dois ficam no mesmo endereço para o navegador, e o cookie do login funciona sem CORS.
- O acesso às telas tem duas barreiras: `src/proxy.ts` confere a sessão na API antes de abrir a página, e o `AppShell` confere com ela aberta. Nenhuma substitui a API, que confere cada pedido.
- O que tem tela e ainda não tem API fica desligado em `src/lib/features.ts`.
- O contrato está em [docs/api](docs/api/README.md), aprovado em 16/12/2026. Services e tipos seguem o `openapi.json`. Mudança começa por ele.
- O login fica em cookie protegido, criado pela API. O código da página não lê nem guarda token.
- Não criar rota de API nem Server Action no Next.js para fazer o papel do backend. Se surgir um motivo técnico, como guardar a sessão em cookie seguro, pergunte antes.

### Telas e componentes

Decidido em 16/12/2026:

- O Figma está validado e manda nas telas. Se uma regra disser algo diferente do desenho, vale o Figma, e a diferença é avisada.
- As regras com origem "Proposta" podem ser seguidas nas telas, sem perguntar uma por uma.
- Componente de um assunto só fica em `components/<assunto>/`, como `components/tasks/`. Em `common/` fica o que mais de um assunto usa.
- As tarefas de implementação estão em [task/](task/README.md).

### PWA

O Looma pode ser instalado no celular e no computador.

| Parte | Onde fica |
| --- | --- |
| Nome, cores e telas de abertura | `src/lib/pwa/app-info.json` |
| Manifest | `src/app/manifest.ts` |
| Service worker e cache | `src/lib/pwa/service-worker.ts` |
| Convite para instalar e aviso de versão nova | `src/lib/pwa/`, `src/hooks/` e `src/components/common/` |
| Tela sem conexão | `src/app/offline/` |
| Testes | `e2e/`, com `npm run test:e2e` |

- **Cache só do que é público e igual para todos.** Página, dado de tela e resposta da API nunca entram. Não usar o `defaultCache` do Serwist, que guarda tudo isso.
- O `public/sw.js` é gerado por `npm run build`, depois do `next build`, e não vai para o Git. A hospedagem precisa usar `npm run build`, e não `next build` direto.
- O service worker só funciona no build de produção e com HTTPS, ou em `localhost`. Em `npm run dev` ele é removido.
- A versão nova só entra quando a pessoa aceita ou fecha o app.
- Mudou a logo ou a cor de fundo? Rode `npm run pwa:assets`.

### Decisões em aberto

Nenhuma destas deve ser decidida sem perguntar.

| Nº | Dúvida | Alternativas | Recomendação |
| --- | --- | --- | --- |
