# Looma

Sistema de tarefas do time: criação com aprovação do admin, tempo por tarefa, ranking por pontos, mural de PRs, projetos com versões e configurações. Roda no navegador e pode ser instalado no celular.

## Rodar

Precisa do Node 20.9 ou mais novo.

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

Para subir site, API e banco juntos no Docker, rode `npm run up` na pasta `back`.

### API

O Looma precisa da API para funcionar: sem ela, não dá para entrar. Ela fica na pasta `back`, ao lado desta, e o README de lá mostra como subir. O site repassa `/v1` para `http://localhost:4000`; para usar outro endereço, copie o `.env.example` para `.env.local` e mude `API_INTERNAL_URL`. O contrato está em [docs/api](docs/api/README.md).

## Comandos

| Comando | Para quê |
| --- | --- |
| `npm run dev` | desenvolver |
| `npm run build` | gerar a versão de produção, com o service worker |
| `npm start` | servir a versão gerada |
| `npm run typecheck` | conferir os tipos |
| `npm run lint` | conferir o código |
| `npm test` | testes de unidade |
| `npm run test:e2e` | testes do PWA, sem precisar da API; usa o Chrome instalado e já faz o build |
| `npm run api:types` | gerar os tipos a partir do contrato |
| `npm run pwa:assets` | gerar ícones e telas de abertura |

## Documentação

- [ARCHITECTURE.md](ARCHITECTURE.md): onde cada código fica e como os dados são buscados.
- [docs/regras](docs/regras): regras do sistema.
- [task](task/README.md): tarefas de implementação.
