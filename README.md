<p align="center"><img src="icon-512.png" width="120" alt="Logo do Tetto: a letra T com uma barra de progresso no traço de cima"></p>

# Tetto

Organizador financeiro pessoal com **teto de gastos por categoria**, organizado pela regra 50/30/20. O app compara o **previsto** do mês com o que já foi **pago** e mostra se o mês cabe na regra.

Feito para o celular, com tema **escuro ou claro**, e funciona **sem internet** depois de instalado.

## Palavras do app

- **Teto:** quanto você quer gastar numa categoria (você define).
- **Limite** e **Meta:** o que a regra 50/30/20 permite ou pede. Necessidades e Desejos têm limite; Poupança tem meta.
- **Previsto:** tudo o que foi lançado no mês, pago ou não.
- **Pago:** o que já aconteceu. **A pagar:** o que ainda falta.

## As abas

| Aba | Para que serve |
|---|---|
| **Início** | O resumo do mês: saldo, receitas e despesas, pendentes, onde está o dinheiro, faturas dos cartões, a regra 50/30/20 e os gastos por categoria. Tocar em qualquer bloco abre o detalhe. |
| **Lançamentos** | O extrato do mês, em **Lista** ou **Calendário**, com filtros por tipo, conta, categoria e recorrentes. Na Lista, a busca acha lançamentos de todos os meses pela descrição, categoria, conta ou valor. |
| **Cartões** | A fatura de cada cartão: valor, fechamento e vencimento, limite disponível e as compras. |
| **Orçamento** | **Tetos** de cada categoria por faixa da regra (no topo, o total de tetos e metas contra 100% da receita; o teto pode valer a partir do mês ou só naquele mês), **Histórico** dos meses passados e **Projeção** dos próximos. |
| **Ajustes** | Regra, tema, moeda, backup e exportação. |

Cada coisa se edita onde aparece: tocar numa conta, cartão ou categoria abre a edição dela. O olhinho no topo esconde os valores em todas as abas (a escolha fica salva no aparelho).

## O que o app faz

- **Lançar:** o botão **+** abre **Despesa**, **Receita**, **Compra no cartão**, **Investir** e **Transferir** (entre contas; a fatura se paga pelo botão **Pagar** do cartão, por Pendentes ou pela compra), cada uma só com os campos dela, e uma calculadora no valor.
- **Pago ou pendente:** o pendente ainda não mexe no saldo, mas já conta no previsto. Passada a data, aparece como **atrasado**.
- **Recorrentes e parcelas:** **Repetir: todo mês** por quantos meses quiser e compras parceladas em até 24x. Ao mudar uma recorrente, o app pergunta se vale só para este mês ou para os próximos também.
- **Categorias:** criadas e editadas no Orçamento ou na própria lista de categorias do lançamento, com ícone, faixa da regra e teto opcional.
- **Regra 50/30/20:** um gasto que faria Necessidades ou Desejos passar do limite só entra se você confirmar.
- **Cartões de crédito:** a compra entra no mês da fatura e só conta como paga quando a fatura é paga. No extrato, aparece no dia do fechamento, como nos apps de banco.
- **Contas e investimentos:** ao editar, informe o **saldo no banco hoje** e o app acerta a diferença. Contas e cartões podem ganhar o círculo na cor do banco com as iniciais.
- **Pendentes e calendário:** o que falta pagar e receber, separado em atrasados, hoje e próximos, com **Pagar** e **Receber** ali mesmo.
- **Projeção:** no topo, **o ano mês a mês** em tabela: receitas, saídas, balanço e saldo no fim de cada mês. Em destaque, o **estimado** (do mês atual em diante, cada categoria pelo maior entre o lançado e o teto do mês); embaixo, o **realizado** (o que já está lançado). Tocar no mês mostra cada faixa e categoria com estimado, realizado e previsto, e dá para exportar em planilha.
- **Backup:** compartilhar (WhatsApp, e-mail, Drive...), salvar no aparelho (`.json`) ou exportar planilha (`.csv`). O app avisa quando o último backup tem mais de 30 dias.

## Privacidade

- Não pede login, nome, e-mail nem nenhum dado pessoal.
- Os dados ficam salvos **somente no aparelho** de quem usa, no armazenamento local do navegador.
- O app não envia dados para nenhum servidor. Este repositório contém apenas o código.

## Como instalar no Android

1. Abra o link do app (na seção **About** deste repositório) no **Chrome**.
2. Toque no menu **⋮** e depois em **Instalar app** (ou **Adicionar à tela inicial**).
3. Abra o app pelo ícone, defina os tetos em **Orçamento**, lance as contas que se repetem com **Repetir: todo mês** e cadastre seus cartões em **Cartões**.

Dica: faça um backup de vez em quando em **Ajustes → Compartilhar backup**.

## Como funciona

É um PWA (Progressive Web App) feito com HTML, CSS e JavaScript puros, sem bibliotecas, sem dependências externas e sem etapa de build: o navegador carrega os arquivos exatamente como estão. O JavaScript é dividido em módulos (ES modules) na pasta `js/`.

| Arquivo | Função |
|---|---|
| `index.html` | Estrutura das telas |
| `style.css` | Visual (cores, tamanhos, layout) |
| `js/app.js` | Inicialização e a casca comum às abas: cabeçalho, abas, diálogos, janelas e botão Voltar |
| `js/base.js` | Constantes, ícones e utilidades de datas e textos |
| `js/estado.js` | Os dados do app e o estado da tela (mês em vista e aba aberta), compartilhados por todos os módulos |
| `js/dados.js` | Dados padrão, validação, gravação no aparelho, recorrências e migração de dados antigos |
| `js/calculos.js` | Tetos, regra 50/30/20, faturas de cartão e saldos |
| `js/ui.js` | Peças de tela usadas por várias abas: avisos, itens de lançamento e linhas de resumo |
| `js/nav.js` | Ações que as abas pedem ao app (redesenhar, trocar de aba, abrir diálogos), para nenhuma aba depender do `app.js` |
| `js/inicio.js` | Aba Início: resumo do mês e a janela de Pendentes |
| `js/lancamentos.js` | Aba Lançamentos: extrato em Lista (com busca) ou Calendário |
| `js/cartoes.js` | Aba Cartões (faturas, pagamentos e compras) e a edição de contas, investimentos e cartões |
| `js/orcamento.js` | Aba Orçamento: tetos, Histórico e Projeção |
| `js/formulario.js` | Formulário do **+**: lançar e editar, categorias e a calculadora do valor |
| `js/ajustes.js` | Aba Ajustes: regra, tema, moeda, backup e exportação |
| `manifest.webmanifest` | Permite instalar o app na tela inicial |
| `sw.js` | Guarda o app no aparelho para funcionar sem internet |
| `icon-192.png`, `icon-512.png` | Ícones |

Por segurança, a página só executa os arquivos JavaScript do próprio app: script embutido no HTML é bloqueado pelo navegador, e o app não pode se conectar a nenhum servidor.

Para publicar uma versão nova, altere os arquivos e troque o número do cache em `sw.js` (por exemplo, `tetto-v90` → `tetto-v91`). O app se atualiza sozinho, sem perder os dados, quando é aberto ou quando volta para a tela com internet.

## Licença

**Todos os direitos reservados.** O código está público apenas para consulta e para o funcionamento do app. Não é permitido copiar, modificar, distribuir ou vender este código, no todo ou em parte, sem autorização. Veja o arquivo [LICENSE](LICENSE).

## Autoria

Projeto desenvolvido em coautoria com IA (Claude, da Anthropic): eu defini o problema, os requisitos e as decisões de produto, e o código foi gerado e revisado em conjunto com a IA. Baseado no Viaggeuro, app de orçamento de viagem do mesmo projeto.
