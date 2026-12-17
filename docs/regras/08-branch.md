# Branch e PR

O dev abre a tarefa e já pega a branch pronta para trabalhar nela.

## Formato

```text
camada-nome-da-tarefa-projeto-id
```

| Tarefa | Projeto | Branch |
| --- | --- | --- |
| nº 42, `[APP] Criar tela de login com biometria` | App de entregas | `app-criar-tela-de-login-com-biometria-app-de-entregas-42` |
| nº 57, `[WEB] Corrigir erro ao salvar endereço no cadastro` | Loja virtual | `web-corrigir-erro-ao-salvar-endereco-no-cadastro-loja-virtual-57` |
| nº 63, `Trocar o texto do botão de envio` (sem camada) | Painel interno | `trocar-o-texto-do-botao-de-envio-painel-interno-63` |

## Regras

| Código | Regra | Origem |
| --- | --- | --- |
| BRA-01 | O nome da branch é gerado a partir do nome da tarefa, em formato slug. | Decidida |
| BRA-02 | O slug fica em minúsculas e sem acentos. Tudo que não for letra ou número vira hífen, sem hífens repetidos nem nas pontas. | Proposta |
| BRA-12 | A branch segue a ordem: camada, nome da tarefa, projeto e ID. Sem camada, começa direto pelo nome. | Decidida |
| BRA-13 | O comando é `git checkout -b`. | Decidida |
| BRA-14 | Ao criar a tarefa, a branch já aparece embaixo do nome e muda enquanto a pessoa preenche. | Decidida |
| BRA-15 | O ID só é garantido depois de criar. Se outra pessoa criar uma tarefa antes, o número do fim muda. | Proposta |
| BRA-07 | O modal tem um botão que copia o comando que cria a branch. É o único comando para copiar. | Decidida |
| BRA-08 | O nome é gravado na primeira cópia. Se a tarefa for renomeada ou transferida depois, a branch continua a mesma. | Proposta |
| BRA-09 | Copiar a branch não muda o status da tarefa. | Proposta |
| BRA-10 | O dev pega a branch só das próprias tarefas; o admin, de qualquer uma. | Decidida |

Comando copiado:

```powershell
git checkout -b app-criar-tela-de-login-com-biometria-app-de-entregas-42
```

Se o dev quiser usar worktree, faz por conta própria. O sistema não participa disso.

Regras removidas: `BRA-03` a `BRA-06` (formato antigo, com o tipo e o número no começo) e `BRA-11` (comando de worktree).

## Pull request (PR)

| Código | Regra | Origem |
| --- | --- | --- |
| PRL-01 | Ao finalizar, o modal tem um campo para o dev colar o link da PR. | Decidida |
| PRL-09 | O link é só informação. O sistema não consulta o GitHub nem espera a PR ser aprovada. | Decidida |
| PRL-10 | A tarefa pode ter mais de uma PR, por exemplo uma do back e outra do front. | Decidida |
| PRL-02 | O campo pode ficar vazio, porque nem toda tarefa tem código. | Decidida |
| PRL-03 | Cada link precisa ser um endereço válido, começando com `https://`. | Proposta |
| PRL-11 | Depois de finalizar, o dev pode corrigir ou acrescentar links nas próprias tarefas. | Proposta |
| PRL-07 | O link da PR aparece na tarefa e abre o GitHub em outra aba do navegador. | Decidida |

As PRs aparecem na aba PRs, descrita em [07-telas.md](07-telas.md).

Regras removidas: `PRL-04`, `PRL-05`, `PRL-06` e `PRL-08` (espera pela aprovação da PR).

## Fica para depois

Criar a branch direto no GitHub com um clique (proposta): exige conectar a conta e ligar cada projeto ao seu repositório.
