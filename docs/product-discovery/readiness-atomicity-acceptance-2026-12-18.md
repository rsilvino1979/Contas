# R2 — Contrato de atomicidade e concorrência (proposta PO)
18/12/2026 20h24 BRT. Adendo, não substitui V1.8/AUD-078 nem DEC-001–017/GOV-PCF-012.

Base verificada: readiness-financial-regression-gate-2026-12-18.md, blob a7c0a6408ed6f003e61a3275c37a92d03d96fcaf, linhas 5–15 (QA-FIN-003, QA-SEC-001, QA-MIG-001). Fonte técnica consultada 18/12/2026: https://firebase.google.com/docs/firestore/manage-data/transactions e https://firebase.google.com/docs/firestore/security/rules-conditions . Transações podem repetir a função em concorrência e falham offline; gravações são atômicas; regras têm limites de 10 acessos por operação e 20 por lote/transação.

## Proposta técnica, não implementação
- P1: validar vínculo ativo e grupo no servidor a cada mutação; não confiar em grupo enviado pelo cliente. Revogação e baixa concorrentes devem ter ordem consistente; se revogação confirmar primeiro, negar baixa. Cache local não é prova de autorização; limpar dados do grupo revogado ao detectar revogação. Não prometer apagar cópias previamente exportadas.
- P2: baixa integral com chave idempotente por grupo e obrigação, leitura de estado e escrita de baixa/estado/auditoria na mesma transação; chave reutilizada com payload divergente retorna conflito. Nenhum efeito externo dentro de callback sujeito a retry. Valores em centavos. Não apresentar sucesso antes de confirmação. Offline: informar indisponibilidade de baixa, sem criar baixa otimista definitiva.
- P0/P2: dimensionar acessos de regras e leituras adicionais por retry no OPEX; volume real desconhecido. Não assumir custo zero. Não usar lote cego para atualizar saldo dependente de estado.

| Teste proposto | Entrada | Resultado exigido |
|---|---|---|
| QA-FIN-003a | Dois clientes baixam obrigação de 61500 centavos simultaneamente | Uma baixa; total realizado 61500; segundo recebe estado já quitado ou conflito |
| QA-FIN-003b | Resposta perdida após commit; mesma chave reenviada | Mesmo resultado, nenhuma nova baixa |
| QA-FIN-003c | Mesma chave com valor divergente | Conflito, sem mutação |
| QA-FIN-003d | Falha antes do commit ou offline | Nenhuma baixa parcial, interface não confirma quitação |
| QA-SEC-001a | Revogação confirmada antes da tentativa de baixa | Negado, histórico do grupo intacto |
| QA-MIG-001a | Interrupção e retomada de lote | Identificadores estáveis, reconciliação de totais, sem duplicação |

Critérios de saída P1/P2: testes concorrentes em ambiente isolado, evidência por commit e logs anonimizados; não são impeditivos para autorizar inventário P0. Nenhum teste de software executado nesta rodada. Sem mudança de escopo, faturas M1, alimentação e VA/VR preservados, lista de compras excluída. Nenhum crédito ou alteração de infraestrutura. AUD-078 e consolidados Word/Excel ainda não recuperados nesta rodada; não certificar prontidão integral.
