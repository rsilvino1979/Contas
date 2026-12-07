# MF-001 — Motor financeiro V1
Status: proposta funcional para detalhamento; DEC-012 aprovada. Não autoriza implementação.

## Mapa funcional
M1: MF-001 motor; MF-002 contas e benefícios; MF-003 receitas; MF-004 despesas; MF-005 recorrências; MF-006 planejamento anual; MF-007 envelopes; MF-008 cartões; MF-009 fluxo; MF-010 dashboard; MF-011 pendências; MF-012 fechamento; MF-013 compartilhamento; MF-014 importação e conciliação; MF-015 metas e reservas; MF-016 dívidas; MF-017 patrimônio; MF-018 simulador. MF-019 inteligência M1/M2; MF-020 integração bancária e MF-021 SaaS M2. Escopo candidato, não compromisso de entrega simultânea.

## Regras e aceite
| ID | Regra | Aceite |
|---|---|---|
| MF-001.01 | Separar planejado, confirmado e pago | 500 previsto, 615 confirmado, 300 pago permanecem distintos; aberto 315 |
| MF-001.02 | Preservar baseline | Desvio de despesa = planejado menos confirmado; -115 no exemplo |
| MF-001.03 | Saldo por conta | Saldo inicial + entradas liquidadas - saídas liquidadas |
| MF-001.04 | Recursos livres e restritos | VA não aumenta saldo monetário livre |
| MF-001.05 | Transferência própria | Débito e crédito vinculados; impacto consolidado zero, tarifas separadas |
| MF-001.06 | Pagamento parcial | Dois pagamentos 300 e 315 liquidam compromisso 615 |
| MF-001.07 | Estorno e reembolso | Movimentos vinculados ao original; preservar trilha |
| MF-001.08 | Duplicidade | Importação repetida não duplica movimento confirmado |
| MF-001.09 | Histórico | Alteração futura não modifica períodos encerrados |
| MF-001.10 | Projeção | Recalcular períodos afetados sem sobrescrever baseline |
| MF-001.11 | Competência e caixa | Conta de dezembro paga em janeiro aparece nas respectivas visões |
| MF-001.12 | Consolidação | Compra no cartão e pagamento da fatura não duplicam despesa |

## Regras complementares propostas
Valores em centavos inteiros; IDs estáveis; compromisso e liquidação com relação 1:N; estados derivados de valores e eventos; cancelamento preserva trilha; sobrepagamento exige classificação explícita; previsão substituída por confirmado na projeção sem somar ambos; reserva é alocação de recursos, não despesa; saldo real não inclui receita futura. Desvio de receita = realizado ou confirmado menos planejado, com base explicitada. Desvio de despesa = planejado menos realizado ou confirmado, com base explicitada. Não misturar competência e caixa na mesma soma.

## MF-002 a MF-004 — próximos requisitos candidatos
Contas correntes, dinheiro, VA, VR, carteiras e cartões; saldo inicial datado; restrições parametrizáveis; receitas monetárias e benefícios exibidos em composição da remuneração sem confundir disponibilidade; despesas com categoria/subcategoria, responsável, competência, vencimento e fonte de pagamento; transferência e reserva separadas de despesa; pagamentos por múltiplas fontes quando permitido.

## Limites
Especificação conceitual, sem testes executados ou novo benchmark nesta rodada. Não alterar código, Firebase ou Lovable. DEC-001 exclui lista de compras. Nenhum dado pessoal ou comercial confidencial publicado.
