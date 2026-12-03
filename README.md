<p align="center"><img src="icon-512.png" width="120" alt="Logo do Tetto: a letra T com uma barra de progresso no traço de cima"></p>

# Tetto

Organizador financeiro pessoal com **teto de gastos por categoria**, organizado pela regra 50/30/20. O app compara o **previsto** do mês (tudo o que foi lançado) com o que já foi **pago**, e mostra se o mês cabe na regra.

Feito para uso no celular, em tema escuro e **sem internet** depois de instalado. Inspirado no jeito simples do Mobills.

## Palavras do app

- **Teto:** quanto você quer gastar numa categoria (você define).
- **Limite** e **Meta:** o que a regra 50/30/20 permite ou pede. Necessidades e Desejos têm limite; Poupança tem meta.
- **Previsto:** tudo o que foi lançado no mês, pago ou não.
- **Pago:** o que já aconteceu. **A pagar:** o que ainda falta.

## Como o app é organizado

| Aba | Para que serve |
|---|---|
| **Início** | Acompanhar o mês: saldo em contas, receitas e despesas (previsto, pago e a pagar), balanço, contas e investimentos, faturas dos cartões, os **pendentes** do mês (a pagar e a receber) e o **Orçamento do mês**, com um velocímetro por faixa da regra e o previsto de cada categoria. Tocar num velocímetro ou numa categoria abre o detalhe: teto ou limite, previsto, pago, a pagar e quanto resta. |
| **Lançamentos** | Duas sub-abas. **Lista:** o extrato do mês num box só, separado por dia (com o saldo do dia), e filtros por tipo (Tudo, Despesas, Receitas, Transferências), o interruptor **↻ Recorrentes** (combina com o tipo, por exemplo só as despesas recorrentes) e, no botão de filtros ao lado de Lista | Calendário, conta, cartão e categoria. **Calendário:** as contas a pagar e a receber do mês. |
| **Cartões** | A fatura do mês de cada cartão: valor, situação, fechamento, vencimento, limite e as compras. Pagar ou reabrir a fatura e editar o cartão. |
| **Orçamento** | Planejar. **Tetos:** cada faixa da regra mostra o limite, a soma dos tetos e quanto resta para distribuir; tocar numa categoria edita o teto, que vale a partir do mês na tela. **Análise:** em **Histórico**, despesas mês a mês para trás, por total, categoria ou cartão, receitas x despesas e a regra 50/30/20 por mês; em **Projeção**, o mesmo para os próximos 6 ou 12 meses, com o balanço previsto do período e se cada categoria sobe, cai, começa ou acaba. |
| **Mais** | Porcentagens da regra, moeda, backup e exportação. |

Cada coisa se edita onde aparece: tocar numa conta, cartão ou categoria abre a edição dela, e os botões **+ Conta**, **+ Investimento**, **+ Novo cartão** e **+ Nova categoria** ficam no fim de cada lista.

## O que o app faz

- **Lançar:** o botão **+** abre **Despesa**, **Receita**, **Compra no cartão**, **Investir** e **Transferir ou pagar fatura**, cada uma só com os campos dela. O 🧮 ao lado do valor abre uma calculadora.
- **Categorias:** criam-se e editam-se dentro do próprio lançamento (**+ Nova categoria** e **Editar**), com nome, ícone e faixa da regra. O teto se define no Orçamento.
- **Pago ou pendente:** todo lançamento tem só dois estados. O pendente ainda não mexe no saldo, mas já conta no previsto. Passada a data, ganha a palavra **atrasado**.
- **Recorrentes:** **Repetir: Todo mês**, por quantos meses quiser (↻ 3/12). Ao mudar um deles, o app pergunta se vale só para este mês ou para os próximos também.
- **Regra 50/30/20:** um lançamento que faria Necessidades ou Desejos passar do limite só entra se você confirmar. No Orçamento, a faixa mostra em vermelho quanto os tetos passam do limite.
- **Cartões de crédito:** compras parceladas (até 24x), estorno, limite usado e disponível e próximas faturas. A compra entra no mês da fatura e só conta como paga quando a fatura é paga. O pagamento da fatura não aparece no extrato, para não contar a compra duas vezes.
- **Contas e investimentos:** ao editar, informe o **saldo no banco hoje**; a diferença vira ajuste de saldo na conta (que não conta como receita nem despesa) ou rendimento no investimento. Aplicar e aporte mensal são pelo **+ → Investir**; no investimento há também **Resgatar**. A meta de Poupança conta as aplicações menos os resgates.
- **Projeção:** na Análise, **Projeção** mostra o que já está lançado nos próximos meses (recorrentes, parcelas e pendentes), para ver se receitas e despesas sobem ou descem no longo prazo. Gastos ainda não lançados não entram; a linha do teto mostra quanto falta planejar.
- **Pendentes:** no Início, logo abaixo do resumo, os quadros **A receber** e **A pagar** (cada um embaixo de Receitas e Despesas) mostra o total, quantos são e quantos estão atrasados. Tocar abre uma janela com o que falta, separado em **Atrasados**, **Hoje** e **Próximos** (inclusive atrasados de meses anteriores), com **Pagar** ou **Receber** em cada linha. A fatura do cartão aparece numa linha só.
- **Calendário:** em Lançamentos → Calendário, as contas, faturas e receitas do mês como uma agenda, com **Pagar**, **Receber** e **Mudar dia**.
- **Ícones:** ícones de traço fino numa cor só, no estilo dos apps de banco.
- **Backup e exportação:** **Compartilhar backup** (WhatsApp, e-mail, Drive...), salvar no aparelho (`.json`) ou exportar planilha (`.csv`). O app lembra quando o último backup tem mais de 30 dias.

## Privacidade

- Não pede login, nome, e-mail nem nenhum dado pessoal.
- Os dados ficam salvos **somente no aparelho** de quem usa, no armazenamento local do navegador.
- O app não envia dados para nenhum servidor. Este repositório contém apenas o código.

## Como instalar no Android

1. Abra o link do app (na seção **About** deste repositório) no **Chrome**.
2. Toque no menu **⋮** e depois em **Instalar app** (ou **Adicionar à tela inicial**).
3. Abra o app pelo ícone, defina os tetos em **Orçamento**, lance as contas que se repetem com **Repetir: todo mês** e cadastre seus cartões em **Cartões**.

Dica: faça um backup de vez em quando em **Mais → Compartilhar backup**.

## Como funciona

É um PWA (Progressive Web App) feito com HTML, CSS e JavaScript puros, sem bibliotecas nem dependências externas.

| Arquivo | Função |
|---|---|
| `index.html` | Estrutura das telas |
| `style.css` | Visual (cores, tamanhos, layout) |
| `app.js` | Toda a lógica do app |
| `manifest.webmanifest` | Permite instalar o app na tela inicial |
| `sw.js` | Guarda o app no aparelho para funcionar sem internet |
| `icon-192.png`, `icon-512.png` | Ícones |

Por segurança, a página só executa o código do arquivo `app.js`: script embutido no HTML é bloqueado pelo navegador, e o app não pode se conectar a nenhum servidor.

Para publicar uma versão nova, altere os arquivos e troque o número do cache em `sw.js` (por exemplo, `tetto-v71` → `tetto-v72`). O app se atualiza sozinho na próxima vez que for aberto com internet, sem perder os dados.

## Licença

**Todos os direitos reservados.** O código está público apenas para consulta e para o funcionamento do app. Não é permitido copiar, modificar, distribuir ou vender este código, no todo ou em parte, sem autorização. Veja o arquivo [LICENSE](LICENSE).

## Autoria

Projeto desenvolvido em coautoria com IA (Claude, da Anthropic): eu defini o problema, os requisitos e as decisões de produto, e o código foi gerado e revisado em conjunto com a IA. Baseado no Viaggeuro, app de orçamento de viagem do mesmo projeto.
