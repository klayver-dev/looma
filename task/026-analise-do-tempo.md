# 026 - Criar a tela de análise do tempo

**Branch:** `feat/criar-tela-de-analise-do-tempo`

**Contexto:**

Mostra quanto tempo as tarefas levam. Figma: Desktop, Tempo (2:53013) e Meu tempo do dev (10:75799); Celular 2:65468. Regras: TEL-19, TEL-20, TEL-57 a TEL-61, TMP-13. Endpoints: `/time/summary`, `/time/tasks`.

**O que fazer:**

- Criar os números, os filtros e os gráficos de tempo médio.
- Criar Contando agora, Mais demoradas e Mais rápidas.
- Criar a tabela com a comparação contra a média e o Exportar.

**Como validar:**

- O dev vê só o próprio tempo, sem comparação com o time.
- Tarefa acima da média do mesmo SP mostra o aviso.
- Período sem tarefa mostra vazio, sem quebrar o gráfico.
