# Cadastro, time e convite

Qualquer pessoa pode se cadastrar, mas só vê alguma coisa depois de entrar em um time.

```text
Cadastra → entra sem time → admin convida pelo e-mail → aceita → vê as tarefas do time
```

## Regras

| Código | Regra | Origem |
| --- | --- | --- |
| ACE-01 | Qualquer pessoa pode se cadastrar e entrar. | Decidida |
| ACE-02 | O e-mail é único: não existem duas contas com o mesmo. | Decidida |
| ACE-03 | Quem não está em um time não vê nada: nem tarefas, nem projetos, nem pessoas, nem ranking. | Decidida |
| ACE-04 | O admin convida pelo e-mail uma pessoa que já se cadastrou. | Decidida |
| ACE-05 | O admin vê quem se cadastrou e ainda está sem time. | Decidida |
| ACE-17 | Clicar em uma pessoa sem time abre um modal com os dados dela e as opções de convidar ou apagar. | Decidida |
| ACE-18 | Apagar remove a conta do sistema. Antes, o sistema pede confirmação, porque não dá para desfazer. | Decidida |
| ACE-19 | Só dá para apagar quem nunca esteve em um time. Quem já teve tarefas sai do time, para o histórico não se perder. | Proposta |
| ACE-20 | O campo de senha tem um botão para mostrar e esconder o que foi digitado. | Decidida |
| ACE-21 | Quem esqueceu a senha recebe um código, por e-mail ou por WhatsApp, à escolha dela, e depois cria outra. | Decidida |
| ACE-24 | Na recuperação, a mensagem é a mesma com ou sem cadastro, para não revelar quem tem conta. | Proposta |
| ACE-25 | O código tem 6 números, vale por 10 minutos e só funciona uma vez. | Proposta |
| ACE-26 | O WhatsApp é opcional no cadastro e pode ser colocado depois no perfil. Sem ele, a recuperação é só por e-mail. | Proposta |
| ACE-22 | Toda senha tem no mínimo 6 caracteres, com pelo menos uma letra maiúscula, um número e um símbolo. Vale no cadastro, na troca e na recuperação. | Decidida |
| ACE-23 | O cadastro mostra três passos: criar a conta, receber o convite do admin e entrar no time. | Proposta |
| ACE-06 | Sem time, a pessoa vê só uma tela dizendo que precisa de um convite. | Proposta |
| ACE-07 | O convite aparece dentro do sistema, e a pessoa aceita ou recusa. Só depois de aceitar ela entra no time. | Proposta |
| ACE-08 | Se o e-mail convidado não tem cadastro, o sistema avisa o admin para pedir que a pessoa se cadastre antes. | Proposta |
| ACE-09 | O admin pode cancelar um convite que ainda não foi respondido. | Proposta |
| ACE-10 | Quem aceita o convite entra como dev. O admin pode mudar o nível depois. | Decidida |
| ACE-11 | O primeiro admin sou eu, definido na instalação. Cadastrar-se nunca torna alguém admin. | Decidida |
| ACE-12 | O admin pode tirar alguém do time, seguindo `PES-10` e `PES-19`. A pessoa volta a não ver nada, mas as tarefas e os pontos dela continuam no histórico. | Decidida |
| ACE-16 | Se a pessoa voltar ao time com a mesma conta, o histórico antigo continua ligado a ela. | Decidida |
| ACE-13 | A primeira versão tem um time só, o meu, mas o sistema já fica preparado para ter outros. | Decidida |
| ACE-14 | Dá para entrar com a conta Google ou com e-mail e senha. O mesmo e-mail é sempre a mesma conta. | Decidida |
| ACE-27 | No primeiro login com o Google em uma conta criada com senha, a senha antiga é apagada e as sessões abertas são encerradas. Assim, quem cadastrou o e-mail de outra pessoa perde o acesso. | Decidida |
| ACE-28 | O código de recuperação é bloqueado depois de 5 erros. | Decidida |
| ACE-29 | Quem está logado não abre as telas de login e cadastro. Quem não está logado não abre a área interna. | Decidida |

## Fica para depois

Login com o Google, recuperação da senha e confirmação da conta, com a pessoa escolhendo receber o código por e-mail ou WhatsApp. As telas do Google e da recuperação já existem e ficam escondidas até a API ter essa parte (`src/lib/features.ts`).

Até lá, o sistema não garante que o e-mail digitado no cadastro é mesmo da pessoa. Por isso, antes de convidar, o admin confere com ela se o cadastro é dela.
