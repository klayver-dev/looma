# Dados de exemplo

Enquanto a API não existe, o Looma responde com dados de exemplo, iguais aos do Figma. Eles entram por baixo do cliente da API, no formato do [contrato](api/README.md). Páginas, hooks e services já são os definitivos.

## Trocar pela API

Configure o endereço em `.env.local`:

```
NEXT_PUBLIC_API_URL=https://endereco-da-api/v1
```

Com ele, o exemplo nem é carregado. Quando a integração terminar, apague a pasta `src/services/api/example`, o arquivo `src/lib/example-accounts.ts` e o que usar `USES_EXAMPLE_DATA`.

## Como usar

- O exemplo abre com o Admin 1. Dá para trocar de pessoa em "Ver como", no fim do menu.
- As contas são `admin@exemplo.com`, `dev1@exemplo.com`, `dev2@exemplo.com`, `dev3@exemplo.com` e `joana@exemplo.com` (sem time). A senha de todas é `Looma@1`.
- O código para recuperar a senha é sempre `123456`. Nada é enviado.
- As datas do Figma são deslocadas para hoje, para os períodos sempre terem o que mostrar.
- O que você muda fica guardado só no seu navegador. Para recomeçar, apague os dados do site.
