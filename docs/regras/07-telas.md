# Telas

Aqui fica o comportamento. O desenho está em [wireframes.html](../telas/wireframes.html).

## Visual

| Código | Regra | Origem |
| --- | --- | --- |
| VIS-01 | A cor principal é o laranja `#F35903`, e o laranja mais claro é `#FD7209`. | Decidida |
| VIS-02 | O sistema tem modo claro e modo escuro. | Decidida |
| VIS-03 | O nome do sistema é Looma. Na tela de login, ele aparece embaixo da logo, que é grande. | Decidida |
| VIS-05 | O item ativo do menu tem uma luz laranja fraca. | Decidida |
| VIS-07 | Login e cadastro têm um painel com a marca ao lado do formulário. O login mostra cartões de exemplo do Looma, e o cadastro mostra os passos. | Decidida |
| VIS-17 | Na barra inferior do celular, o item ativo tem só um risco laranja reto embaixo, sem fundo nem ícone preenchido de laranja. A luz de `VIS-05` não vale ali. | Decidida |
| VIS-08 | O brilho laranja é sempre discreto, sem efeito de neon. | Decidida |
| VIS-06 | O menu lateral pode ser recolhido, mostrando só os ícones. | Proposta |
| VIS-04 | Os campos de texto têm um exemplo dentro (placeholder). | Decidida |

## Componentes padrão

Valem para todas as telas.

| Código | Regra | Origem |
| --- | --- | --- |
| VIS-09 | Todo campo de escolha (select) tem o mesmo visual, arredondado, e abre a lista do Looma, nunca a do navegador. | Decidida |
| VIS-10 | Com mais de 8 opções, a lista do select ganha um campo de busca. | Proposta |
| VIS-11 | Toda tabela tem filtro por condições, ordenação e paginação. | Decidida |
| VIS-12 | No filtro, cada condição tem coluna, comparação e valor. As condições se juntam com E ou com OU. | Proposta |
| VIS-13 | A tabela mostra 10 linhas por página. Dá para mudar para 25, 50 ou 100. | Proposta |
| VIS-14 | O admin pode exportar a tabela de tarefas e a do time. Na tela Tempo, cada um exporta o que vê. O arquivo sai com os filtros aplicados. | Proposta |
| VIS-15 | Número ou termo que pode gerar dúvida tem um "?" com a explicação. | Decidida |
| VIS-16 | Campo de busca mostra sugestões enquanto a pessoa digita. | Decidida |

## Configurações

| Código | Regra | Origem |
| --- | --- | --- |
| CFG-01 | O menu Configurações reúne tudo que é ajuste do sistema. O tema claro ou escuro fica lá. | Decidida |
| CFG-03 | Quem está logado pode atualizar a própria senha, informando a atual e repetindo a nova. | Decidida |
| CFG-04 | A nova senha segue o padrão de `ACE-22` e é diferente da atual. | Proposta |
| CFG-05 | Quem entra só com o Google pode criar uma senha nessa mesma tela, sem informar a atual. | Proposta |
| CFG-02 | Configurações tem também o perfil (nome, foto e WhatsApp) e o botão Sair. | Proposta |
| CFG-06 | Configurações tem um menu próprio à esquerda, com as seções Meu perfil, Senha, Aparência, Instalar, Foguinho, Status e Integrações, e uma busca. | Decidida |
| CFG-16 | Em tela estreita, o menu de Configurações não vira uma faixa no topo: a lista das seções abre pelo título da tela. | Decidida |
| CFG-07 | O tema pode ser Claro, Escuro ou Igual ao computador. Quem nunca escolheu começa no Escuro. | Proposta |
| CFG-08 | Em Aparência, a pessoa escolhe também se o menu fica recolhido, como a tela Tarefas abre e o espaço entre as linhas das tabelas. | Proposta |
| CFG-09 | A mudança de aparência aparece na hora, mas só fica guardada ao salvar. Vale só para a própria pessoa. | Proposta |
| CFG-10 | A seção Integrações conecta o Claude (`INT-01`). GitHub e Slack aparecem como Em breve. | Decidida |
| CFG-13 | O admin cadastra ali os feriados do time e as férias de cada pessoa. | Proposta |
| CFG-12 | A seção Foguinho guarda a meta (`RNK-10`) e vale para todo o time. Só o admin vê e muda. | Proposta |
| CFG-11 | Só o admin vê a seção Integrações. | Proposta |
| CFG-14 | A foto do perfil aceita PNG, JPG ou WebP, com até 2 MB. | Decidida |
| CFG-15 | Quem não quis instalar o Looma na hora do convite pode instalar depois, em Configurações. | Decidida |

## Dashboard

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-76 | O Dashboard é a visão geral do sistema e fica em primeiro no menu, acima de Tarefas. | Decidida |
| TEL-77 | Ele mostra só os dados mais importantes, para não ficar poluído. | Decidida |
| TEL-78 | No topo ficam as entregas e os pontos do mês, as tarefas em andamento e as que esperam aprovação. As entregas e os pontos são comparados com o mês passado até o mesmo dia. | Proposta |
| TEL-79 | Embaixo ficam quatro blocos: Precisa de atenção, Time agora, Entregas por semana e Projetos. | Proposta |
| TEL-80 | Precisa de atenção reúne as tarefas esperando aprovação, os bugs de prioridade alta não iniciados e as tarefas iniciadas que passaram da média do mesmo SP. | Proposta |
| TEL-81 | O admin e o dev têm Dashboard. O do admin mostra o time todo, e o do dev mostra só os dados dele, sem nada do admin. | Decidida |
| TEL-83 | No do dev, o topo mostra a posição no ranking no lugar das aprovações. Os blocos são: Precisa de atenção, Suas próximas tarefas, Entregas por semana e Seu foguinho. | Proposta |
| TEL-84 | No do dev, Precisa de atenção mostra também as tarefas dele que foram recusadas. A média de tempo usada é a dele, não a do time. | Proposta |
| TEL-85 | O Dashboard é a primeira tela de todos ao entrar. | Proposta |
| TEL-82 | Tarefa pessoal não entra no Dashboard. | Proposta |

## Lista de tarefas

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-01 | O botão Pessoa abre a lista do time, com foto e nome. Clicar em alguém mostra só as tarefas daquela pessoa. | Decidida |
| TEL-02 | Qualquer pessoa pode clicar na foto de outra e ver as tarefas dela, respeitando `PES-12`. | Decidida |
| TEL-03 | Clicar de novo na foto selecionada remove o filtro. | Proposta |
| TEL-04 | A tela Tarefas abre com as tarefas de todo mundo. | Decidida |
| TEL-73 | Quem não tem foto aparece com as iniciais do nome. | Decidida |
| TEL-74 | Ao clicar em uma pessoa, um anel gira em volta da foto dela até as tarefas carregarem. | Decidida |
| TEL-75 | A pessoa logada aparece com o próprio nome, nunca como "Eu" ou "Você". | Decidida |
| TEL-05 | Cada linha mostra ID, nome com prefixo, responsável, projeto, tipo, prioridade, status e SP. | Proposta |
| TEL-86 | A última coluna da lista é Ações, com um menu para ver, editar, cancelar e excluir. Só aparece o que a pessoa pode fazer. | Decidida |
| TEL-38 | A pessoa escolhe como ver as tarefas: Lista, Kanban ou Cartões. | Decidida |
| TEL-39 | No Kanban, arrastar o cartão faz o mesmo que os botões da tarefa e segue as mesmas permissões. Arrastar para Concluída abre o modal de finalização. | Proposta |
| TEL-40 | Abas mostram cada status com a quantidade de tarefas. Clicar em uma filtra por ele. | Proposta |
| TEL-06 | Em Lista e Cartões, as tarefas são agrupadas por status. Concluídas e canceladas começam recolhidas. | Proposta |
| TEL-07 | Além da pessoa, dá para filtrar por cliente, projeto, tipo, prioridade, camada, status e ID. | Decidida |
| TEL-26 | Os filtros se somam, e também dá para buscar pelo nome. | Proposta |
| TEL-24 | Tarefas de prioridade Alta e tarefas do tipo Bug aparecem primeiro na lista. | Decidida |
| TEL-25 | Dentro de cada status, a ordem é: Bug com prioridade Alta, outras de prioridade Alta, outros Bugs, Média e Baixa. No empate, a mais antiga vem primeiro. | Proposta |
| TEL-16 | O admin vê quantas tarefas aguardam aprovação e abre a lista delas com um clique. | Proposta |
| TEL-17 | O admin aprova ou recusa pelo modal da tarefa. | Proposta |

Não há agrupamento por sprint na primeira versão (Decidida).

## Modal da tarefa

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-08 | Clicar na tarefa abre um modal com os dados e a descrição completa. | Decidida |
| TEL-09 | O modal mostra quem criou e quem é o responsável, e permite transferir, conforme `PES-08`. | Decidida |
| TEL-10 | No topo do modal fica o comando da branch, em uma faixa com o ícone de copiar, conforme [08-branch.md](08-branch.md). | Decidida |
| TEL-87 | O modal mostra pouca informação. ID, projeto, tipo e quem criou ficam em uma linha embaixo do nome. Ao lado da descrição ficam só o status, o responsável, a prioridade, o SP e o tempo. | Decidida |
| TEL-88 | Editar, cancelar e excluir ficam em um menu ao lado do X, para também funcionar no Kanban e em Cartões. | Proposta |
| TEL-11 | O modal mostra só as ações que o nível da pessoa permite (`PES-13`). | Proposta |
| TEL-12 | O modal mostra o histórico de status, responsável e SP. | Proposta |
| TEL-13 | Cada tarefa tem um link próprio, que abre direto no modal dela. | Proposta |
| TEL-18 | O modal tem um só botão de andamento: Iniciar. Depois do clique, ele vira um botão verde Finalizar. As regras estão em [09-tempo.md](09-tempo.md). | Decidida |
| TEL-21 | Ao clicar em Finalizar, abre um modal com o tempo gasto e o campo para colar o link da PR. | Decidida |
| TEL-22 | O modal de finalização mostra também os pontos ganhos. | Proposta |
| TEL-23 | Só o admin vê a opção de alterar o tempo. | Decidida |

## Meu tempo

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-57 | A tela Tempo reúne a análise completa do tempo: médias, tarefas mais demoradas e mais rápidas, tarefas contando agora e a lista de todas. | Decidida |
| TEL-58 | O tempo médio aparece por pessoa, por SP, por tipo e por projeto. O tempo por ponto aparece mês a mês. | Proposta |
| TEL-59 | Dá para filtrar por pessoa, projeto e período, com datas escolhidas. | Proposta |
| TEL-60 | Cada tarefa é comparada com a média das tarefas do mesmo SP. A tarefa iniciada que passa dessa média recebe um aviso. | Proposta |
| TEL-61 | O dev vê a mesma tela só com os dados dele, sem comparação com o time. | Proposta |
| TEL-19 | O dev vê as tarefas que fez e quanto tempo gastou em cada uma. | Decidida |
| TEL-20 | A tela mostra o tempo médio por tarefa na semana e no mês, e o tempo de cada tarefa ao lado do SP dela. | Proposta |

## Aba PRs

Mural das entregas: conforme os devs finalizam, as tarefas vão caindo aqui.

```text
✅ Dev 1 finalizou: "[BO] Criar filtro de pedidos por data"   #42   17h17
   PRs:
   • https://github.com/dono/projeto-back/pull/118
   • https://github.com/dono/projeto-front/pull/96
```

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-27 | Toda tarefa finalizada aparece na aba PRs, com quem finalizou, o nome da tarefa e os links das PRs. | Decidida |
| TEL-28 | A mais recente fica no topo, e a lista é separada por dia. | Proposta |
| TEL-68 | A aba PRs tem o visual de um canal do Slack: cada entrega é uma mensagem do Looma, com quem finalizou, a tarefa e os links. | Decidida |
| TEL-69 | Embaixo da mensagem aparece um resumo com o projeto, o tipo, o SP e o ID da tarefa. | Proposta |
| TEL-70 | O dia aparece entre as mensagens. Clicar nele abre a lista de dias para pular direto. | Proposta |
| TEL-29 | Aparecem também o ID e a hora. | Proposta |
| TEL-33 | Clicar na tarefa abre o modal com os dados dela. | Decidida |
| TEL-34 | Clicar no link leva para a PR no GitHub, onde ela é aprovada. | Decidida |
| TEL-30 | Tarefa finalizada sem link também aparece, só sem a lista de PRs. | Proposta |
| TEL-31 | Todos veem a aba. Tarefas de projeto pessoal só aparecem para o dono (`PES-12`). | Proposta |
| TEL-32 | Se o admin reabrir a tarefa, ela sai da aba até ser finalizada de novo. | Proposta |

## Time

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-41 | O admin vê as pessoas em cartões ou em tabela. | Decidida |
| TEL-62 | Ao convidar, o admin digita o nome ou o e-mail e escolhe na lista de cadastrados sem time. | Decidida |
| TEL-42 | Clicar em uma pessoa do time abre a página de análise dela. | Decidida |
| TEL-48 | O cartão mostra o andamento do mês, a tarefa que a pessoa está fazendo, os pontos no total e a última entrega. | Proposta |
| TEL-49 | O andamento do mês é: tarefas entregues no mês dividido por elas mais as pendentes de agora. | Proposta |

### Análise da pessoa

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-50 | Mostra as tarefas da pessoa, quantas ela fez e quantos pontos ganhou desde a primeira. | Decidida |
| TEL-51 | Mostra o tempo médio por tarefa, a tarefa mais rápida e a mais demorada. | Decidida |
| TEL-52 | Mostra também o tempo por ponto, os bugs resolvidos, os pontos por mês e as tarefas por tipo e por projeto. O tempo aparece ao lado da média do time. | Proposta |
| TEL-53 | Dá para ver desde o início, só este mês ou só esta semana. | Proposta |
| TEL-54 | Só entram tarefas concluídas de projetos de cliente. Tarefa pessoal fica de fora. | Proposta |
| TEL-55 | Só o admin vê a análise das pessoas. | Proposta |
| TEL-56 | A análise é só para consulta. Desligar alguém da empresa não é registrado no Looma. | Decidida |

## Projetos

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-43 | A tela Projetos mostra cada projeto com logo, versão atual, porcentagem entregue, tarefas pendentes e pessoas, em cartões ou tabela. No topo fica o resumo geral. | Decidida |
| TEL-44 | Clicar no projeto abre a página dele, com a análise de entrega, as pessoas e as tarefas. | Decidida |
| TEL-45 | A página do projeto mostra as versões em uma linha do tempo. | Proposta |
| TEL-46 | Clicar em uma pessoa na página do projeto mostra só as tarefas dela ali. | Proposta |
| TEL-47 | Só o admin vê a tela Projetos. | Decidida |

## Ranking

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-14 | Uma tela mostra a classificação dos devs por pontos. O cálculo está em [04-pontos.md](04-pontos.md). | Decidida |
| TEL-63 | Os três primeiros aparecem em um pódio, e o 1º lugar usa uma coroa. Os demais ficam em uma lista embaixo. | Decidida |
| TEL-64 | No empate em 1º lugar, todos os empatados usam a coroa. Quem não pontuou no período não sobe no pódio. | Proposta |
| TEL-65 | O ranking tem um fogo animado, que parece queimar de verdade. | Decidida |
| TEL-66 | O fogo mostra a sequência da pessoa (`RNK-07`). Junto aparecem quantos pontos faltam para o 1º lugar e os dias da semana com entrega. | Proposta |
| TEL-71 | Nos dias da semana, os que já passaram têm um check. | Decidida |
| TEL-72 | O check é forte no dia com a meta feita e fraco no dia sem. Hoje tem um anel até a meta ser feita. Dia que não conta fica apagado. | Proposta |
| TEL-67 | Quem desativou animações no aparelho vê o fogo e a coroa parados. | Proposta |
| TEL-15 | Clicar em uma pessoa no ranking mostra as tarefas que geraram os pontos dela. | Proposta |

## Avisos

| Código | Regra | Origem |
| --- | --- | --- |
| TEL-35 | Um sino no topo mostra quantos avisos a pessoa ainda não viu. Clicar no aviso abre a tarefa. | Decidida |
| TEL-37 | A pessoa sem time vê o convite na tela de espera, e o admin é avisado quando ela aceita ou recusa. | Proposta |
| TEL-36 | O dev é avisado quando recebe uma tarefa e quando a que ele criou é aprovada ou recusada. O admin é avisado quando há tarefa para aprovar. | Decidida |

O sino começa simples e vai sendo melhorado depois.
