# Prontidão R1 — proposta de escopo e aceite
10/12/2026 BRT. Proposta PO, não aprovação, implementação ou homologação. Complemento aditivo; não substitui documentos anteriores. Referência solicitada V1.8/AUD-078 ainda não recuperada integralmente.

## Matriz de jornadas
| Jornada / referência | Fase proposta | Dependência | Aceite integrado |
|---|---|---|---|
| Acesso, família, membros, contas MF-002/013 | MVP | identidade, isolamento | três membros, conta conjunta e individual; acesso autorizado apenas; inativação preserva histórico |
| Catálogos MF-003/004, DEC-017 | MVP | família | salário inicial renomeável; novas receitas/despesas e subcategorias; cadastro contextual sem perder formulário; inativação não apaga histórico |
| Receitas MF-001/003 | MVP | contas, catálogo | eventual, fixa, variável, parcelada; titular, destino, previsão, confirmação, recebimento, consulta e correção; futuro não altera saldo real |
| Despesas MF-001/004, DEC-013 | MVP | contas, catálogo | energia prevista 500 confirmada 615; pagamento integral 615, desvio -115; consulta, edição, estorno rastreável; parcial só elegível |
| Recorrência MF-005 | MVP | receitas/despesas | alteração pontual/futura; dez parcelas sem décima primeira; regeneração sem duplicidade; encerramento mantém dívida; atravessa exercício |
| Transferência MF-001 | MVP | duas contas | transferência própria 500 altera contas, não resultado; tarifa separada; correção vinculada |
| VA/VR e alimentação MF-002/007 | MVP | contas restritas | VA 1000 não cobre aluguel; saldo restrito separado; alimentação permanece; lista de compras excluída |
| Planejamento MF-006/009 | MVP | motor, recorrência | mensal/anual, previsto/projetado/realizado; saldo 2000, saída 2500 antes de entrada 4000 sinaliza insuficiência 500; vencido sem data permanece visível |
| Orçamento MF-007 | MVP básico | catálogo, benefícios | limite 3300, gastos 2200, saldo orçamento 1100; aporte não altera limite; limite zero explícito distinto de ausência; sem duplicação |
| Cartão DEC-015/017 | MVP mínimo proposto, conflito de fase | motor | fatura agregada, prevista/fechada, vencimento, pagamento real; 3500 menos parcial permitido 1500 deixa 2000; refinanciamento não é pagamento; sem compras individuais |
| Dashboard e pendências MF-010/011 | MVP | todas anteriores | totais iguais aos módulos; filtros, busca funcional, últimos lançamentos por categoria; alerta resolvido sem duplicação; registro não executa operação bancária |
| Continuidade MF-012 | MVP essencial; fechamento formal M1 | motor | mês seguinte inicia sem fechamento; saldo não vira receita; obrigação aberta preservada; correção rastreável |
| Portabilidade e recuperação | MVP essencial | segurança e persistência | exportação mínima e restauração verificável em ambiente de teste; sem relatório avançado obrigatório |
| Rateio MF-013 DEC-018 | MVP candidato | membros, liquidação | 600 dividido 300/180/120, pago por um: consolidado 600, sem dívida interna automática; rateio ausente não inventa valores |
| MF-014 conciliação por arquivo; MF-015 metas/reservas; MF-016 dívidas; MF-017 patrimônio; MF-018 simulador | M1 candidato | motor íntegro | importação idempotente; reserva não cria ativo; dívida sem juros inventados; patrimônio separado de caixa; cenário não altera baseline |
| MF-019 inteligência, MF-020 integração bancária, MF-021 SaaS | M2 candidato (MF-019 pode ser M1 após revisão) | segurança, escala | sem execução bancária implícita; isolamento e consentimento; não comprometer MVP |

Todos os aceites são planejados, não executados. Em cada jornada aplicar criação, consulta, edição, estados vazios, autorização, erros, persistência e regressão. MVP único, incrementos técnicos não são MVPs independentes.

## Conflitos e resolução proposta
- DEC-013 prevalece sobre MF-001.06/MF-004.08: parcial condicionado, inclusive exceções importadas preservadas.
- DEC-015 substitui MF-008 detalhado. DEC-015 denomina cartão simplificado M1; DEC-017 inclui fatura simplificada na sequência do MVP. Propor confirmar na aprovação única o núcleo mínimo no MVP e produtividade em M1, sem compras individuais.
- DEC-017 complemento prevalece sobre sequência antiga: recorrência e catálogos são dependências iniciais, não entregas posteriores.
- DEC-018 registra diretriz multipessoa, mas detalhes são candidatos. Propor responsabilidade e pagador no MVP, rateio opcional sem compensação automática; confirmar na aprovação única.
- MF-012: continuidade e correção essenciais; fechamento formal opcional pode ser M1. Metas/reservas M1 conforme DEC-017; não transformar mockup em compromisso funcional.
- DEC-001 exclui lista de compras, não alimentação nem VA/VR.
- Identidade visual já aprovada: preservar integralmente; três alternativas de layout antes da implementação visual, sem reabrir marca. Validação comercial e vetores pendentes, não bloqueiam preparação.

## Evidências documentais lidas
Blobs: README aeb6241b7d526ccc8fdc3a8e128da773cb4b0a69 (DEC-001–011); DEC-012 e9d6715dedfffbfb2de1e9472381478361bc24e0; DEC-013 74a7ce7b08bd4ca3179a219d60fb0c3ac76846ef; DEC-014 a7f5c806c69a2aa5aa15413d7026f4406f79bec1; DEC-015 566d2d5e8c72154dcadeb24057c8348a9b9bbb95; DEC-016 db7d7380b50a62c253653dd60140442f67e81c5d; DEC-017 e4b56a4bbe830c7399cd3b6a32f53276451bbbf7; complemento 646d53147dbc130cae00a1e448813614be7a719c; DEC-018 c17b9e97d9f3a45bb2d8d21f8e9fd9eb10277611; GOV-PCF-012 1f2ce0c4fc4d81e1030f8333a1ad4441059839f6. MF-001, 005, 006/007, 008/009, 010/012 e AUD-026 lidos integralmente. Blobs são identificadores de conteúdo, não commits.
## Gate
R1 material entregue como proposta parcial reconciliada com documentos recuperados. Falta localizar V1.8/AUD-078 e confrontar inventário acumulado; não declarar completude. R2 deve estabelecer arquitetura, evidências por commit/linha e OPEX; R3 consolidar artefatos e aprovação única. Nenhum teste de software executado. Nenhuma autorização de desenvolvimento.
