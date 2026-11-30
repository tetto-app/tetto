<p align="center"><img src="icon-512.png" width="120" alt="Logo do Tetto: a letra T com uma barra de progresso no traço de cima"></p>

# Tetto

Organizador financeiro pessoal com **teto de gastos por categoria**, organizado pela regra 50/30/20. A cada lançamento, o app mostra quanto você já gastou e quanto ainda pode gastar no mês, e acompanha a regra 50/30/20 sobre a sua receita.

Feito para uso no celular, em tema escuro e **sem internet** depois de instalado.

## Como o app é organizado

| Aba | O que tem |
|---|---|
| **Início** | Saldo em contas (acumulado dos meses anteriores), receitas e despesas e balanço do mês, saldo de cada conta e investimentos, fatura de cada cartão, resumo da regra 50/30/20 em três linhas e gastos por categoria (todas as categorias de despesa com gasto, teto e %, da que mais gasta para a que menos gasta; as barras ficam no Orçamento) |
| **Lançamentos** | Extrato do mês agrupado por dia, com filtros por tipo, por conta ou cartão e por categoria |
| **Cartões** | Cada cartão com a fatura do mês (já gasto e programado), limite e as compras da fatura já abertas, próximas faturas com parcelas e faturas anteriores. Um botão por cartão: **Pagar fatura** (ou **Reabrir fatura** depois de paga). Tocar no nome do cartão abre a edição dele; **+ Novo cartão** fica no fim da aba. Com mais de um cartão, os chips no topo (Todos ou um cartão) filtram a aba; tocar num cartão no Início abre a aba só com ele |
| **Orçamento** | **Tetos e regra:** cada parte da regra 50/30/20 (limite, planejado e gasto) com as suas categorias, quanto resta em cada uma. Tocar numa categoria abre a edição dela (nome, teto e parte da regra), e **+ Nova categoria** fica no fim de cada parte. Também mostra as **categorias de receita**, com o botão **+ Nova categoria de receita**. **Análise:** gráficos e tendências mês a mês do total, de cada categoria e dos cartões de crédito (todos juntos ou um cartão), para ver se está gastando mais ou menos. |
| **Mais** | Ajustes gerais: porcentagens da regra 50/30/20, moeda, backup e exportação |

Cada coisa é gerenciada onde aparece: contas e investimentos no **Início** (com aplicar, resgatar e atualizar valor), cartões em **Cartões** e categorias e tetos no **Orçamento**. Não há botões de "editar" ou "gerenciar": tocar numa conta, cartão ou categoria abre a edição só dela, e os botões **+ Conta**, **+ Investimento**, **+ Novo cartão** e **+ Nova categoria** ficam no fim de cada lista. Contas e investimentos abrem numa janela; a do investimento também tem Aplicar, Resgatar, Atualizar valor e Aporte mensal.

O botão **+** abre um menu com as ações, e cada uma mostra só os campos dela: **Despesa**, **Receita**, **Compra no cartão** (com parcelas), **Investir** e **Transferir ou pagar fatura**.

## O que o app faz

- **Hierarquia simples:** parte da regra (Necessidades, Desejos, Poupança) → categoria. Cada categoria de despesa tem um **teto** mensal; o detalhe (aluguel, luz, iFood) vai na descrição do lançamento.
  - **Ao lançar pelo +:** o app mostra o teto da categoria, quanto fica com o gasto e quanto ainda resta, ou quanto passou.
  - **Calculadora:** o botão 🧮 ao lado do valor abre um teclado com + − × ÷ (por exemplo, para dividir uma compra).
  - **Compra no cartão:** o campo **Entra na fatura** vem sugerido pela data da compra e pode ser trocado; nas parceladas, a primeira parcela entra na fatura escolhida e as outras nas seguintes.
- **Recorrentes:** ao lançar pelo +, escolha **Repetir: todo mês** (aluguel, internet, salário). O app lança sozinho todo mês, como pendente, no mesmo dia e na mesma conta, e marca o lançamento com ↻. Para mudar, toque no lançamento de qualquer mês: ao salvar, o app pergunta se vale **só para este mês** ou **para este e os próximos**. Para parar de repetir, use **Excluir lançamento → Este e os meses seguintes**. O filtro **Recorrentes** em Lançamentos mostra todos eles juntos.
- **Regra 50/30/20:** mostra quanto da receita do mês vai para Necessidades, Desejos e Poupança, e funciona como trava:
  - um gasto que faria Necessidades ou Desejos passar do limite do mês só é lançado se você confirmar;
  - no Orçamento, quando os tetos de uma parte passam do limite, o app oferece ajustar o teto para o máximo que cabe.

  As porcentagens podem ser ajustadas.
- **Análise:** gráficos de barras dos últimos 6 ou 12 meses, por total ou por categoria, com a linha do teto. Mostra a tendência em relação ao mesmo período do mês anterior (parabéns quando os gastos caem, alerta quando sobem), o que mais mudou, receitas x despesas e a regra 50/30/20 mês a mês.
- **Cartões de crédito:** compras parceladas (até 24x), limite usado e disponível, fatura separada em já gasto e programado e próximas faturas com as parcelas comprometidas.
- **Investimentos:** quantos precisar. A meta de Poupança conta só as aplicações (menos os resgates); as categorias da Poupança servem para planejar quanto guardar. Atualizar o valor registra o rendimento.
- **Estorno no cartão:** ao abrir uma compra no cartão, **↩ Estornar esta compra** registra o valor devolvido, já com o cartão e a categoria da compra. Ele abate a fatura, libera o limite e devolve o valor ao teto da categoria escolhida.
- **Reajuste de saldo:** toque na conta no Início e informe o saldo real de hoje. A diferença vira um "Ajuste de saldo", que não conta como receita nem despesa.
- **Aporte mensal:** fica no próprio investimento, no **Início**, e também aparece no filtro **Recorrentes** de Lançamentos. O app programa os próximos 12 meses como pendentes e vai estendendo sozinho.
- **Programados:** lançamentos com data futura já contam no orçamento daquele mês, sem mexer no saldo de hoje das contas.
- **Calendário de contas:** a aba Lançamentos tem um calendário do mês com as contas a pagar (recorrentes, pendentes ou programadas), as faturas dos cartões e as receitas, como uma agenda; gastos do dia a dia ficam só no extrato. O filtro de tipo vale para o calendário: **Despesas** mostra só as contas e **Receitas** só as receitas. As cores mostram o que falta pagar (amarelo), o que está atrasado (vermelho), o que já foi pago (verde) e as receitas (azul). Tocar num dia mostra o que há nele, com **Pagar** ou **Receber** e **Mudar dia** (depois toque no novo dia). A data é uma só: mudar pelo calendário ou pelo lançamento vale para o app todo. No Início, o card **Vencimentos** mostra o que está atrasado, vence hoje ou nos próximos 3 dias.
- **Backup e exportação:** backup completo em `.json`, planilha `.csv` para Excel e Google Planilhas, e lembrete quando o último backup tem mais de 30 dias.

## Privacidade

- Não pede login, nome, e-mail nem nenhum dado pessoal.
- Os dados ficam salvos **somente no aparelho** de quem usa, no armazenamento local do navegador.
- O app não envia dados para nenhum servidor. Este repositório contém apenas o código.

## Como instalar no Android

1. Abra o link do app (na seção **About** deste repositório) no **Chrome**.
2. Toque no menu **⋮** e depois em **Instalar app** (ou **Adicionar à tela inicial**).
3. Abra o app pelo ícone, defina os tetos em **Orçamento**, lance as contas que se repetem com **Repetir: todo mês**, confira as contas no **Início** e cadastre seus cartões em **Cartões**.

Dica: faça um backup de vez em quando em **Mais → Exportar backup**.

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

Para publicar uma versão nova, altere os arquivos e troque o nome do cache em `sw.js` (por exemplo, de `tetto-v21` para `tetto-v22`). O app se atualiza sozinho na próxima vez que for aberto com internet, sem perder os dados.

## Licença

**Todos os direitos reservados.** O código está público apenas para consulta e para o funcionamento do app. Não é permitido copiar, modificar, distribuir ou vender este código, no todo ou em parte, sem autorização. Veja o arquivo [LICENSE](LICENSE).

## Autoria

Projeto desenvolvido em coautoria com IA (Claude, da Anthropic): eu defini o problema, os requisitos e as decisões de produto, e o código foi gerado e revisado em conjunto com a IA. Baseado no Viaggeuro, app de orçamento de viagem do mesmo projeto.
