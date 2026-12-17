# Looma

Sistema de tarefas do time: criação com aprovação do admin, tempo por tarefa, ranking por pontos, mural de PRs, projetos com versões e configurações. Roda no navegador e pode ser instalado no celular.

## Rodar

Precisa do Node 20.9 ou mais novo.

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

### Dados de exemplo

Sem o endereço da API, o Looma usa dados de exemplo, guardados no próprio navegador. O botão **Ver como**, no menu (no celular, em **Mais**), troca entre admin, dev e uma pessoa sem time. Para recomeçar do zero, apague os dados do site no navegador.

### API

Copie o `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_API_URL` com o endereço da API, já com a versão. Com ele preenchido, os dados de exemplo deixam de ser usados. O contrato está em [docs/api](docs/api/README.md).

## Comandos

| Comando | Para quê |
| --- | --- |
| `npm run dev` | desenvolver |
| `npm run build` | gerar a versão de produção, com o service worker |
| `npm start` | servir a versão gerada |
| `npm run typecheck` | conferir os tipos |
| `npm run lint` | conferir o código |
| `npm test` | testes de unidade |
| `npm run test:e2e` | testes dos fluxos e do PWA; usa o Chrome instalado e já faz o build |
| `npm run api:types` | gerar os tipos a partir do contrato |
| `npm run pwa:assets` | gerar ícones e telas de abertura |

## Documentação

- [ARCHITECTURE.md](ARCHITECTURE.md): onde cada código fica e como os dados são buscados.
- [docs/regras](docs/regras): regras do sistema.
- [task](task/README.md): tarefas de implementação.
