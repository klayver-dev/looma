# 016 - Criar o formulário de criar e editar tarefa

**Branch:** `feat/criar-modal-de-cadastrar-e-editar-tarefa`

**Contexto:**

Toda tarefa segue o padrão Contexto, O que fazer e Como validar. Figma: Desktop, Criar tarefa (2:50503) e do dev (10:74006). Regras: TAR-01 a TAR-08, TAR-10 a TAR-16, TAR-19 a TAR-24, PTS-01, PTS-08, BRA-14, APR-01. Endpoints: `/tasks`, `/tasks/next-number`, `/files/images`.

**O que fazer:**

- Criar o formulário com validação e a branch aparecendo enquanto a pessoa preenche.
- Manter os três rótulos da descrição e aceitar imagens coladas, arrastadas ou escolhidas.
- Usar o mesmo formulário para editar.

**Como validar:**

- Nome com menos de 15 letras, minúscula no começo, ponto no fim ou `[prefixo]` não passa.
- Apagar toda a descrição traz os três rótulos de volta.
- Projeto pessoal esconde o SP, e tarefa de dev vai para aprovação.
