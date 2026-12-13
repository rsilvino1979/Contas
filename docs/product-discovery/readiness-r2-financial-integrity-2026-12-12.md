# R2 — Integridade financeira, migração e recuperação
12/12/2026 22h20 BRT. Proposta aditiva, não aprovação ou homologação. Complementa readiness-r2-security-gate-2026-12-12.md (blob 3382bcba3eb111947485410fb608f4ca526aea62). DEC-001–017 e GOV-PCF-012 prevalecem. Baseline V1.8/AUD-078 ainda não recuperada integralmente; não substituir requisitos existentes.

| ID | Teste sintético durante construção | Aceite |
|---|---|---|
| INT-01 | Despesa R$ 100,01 e estorno integral | Efeito líquido zero; trilha preservada; valores em centavos inteiros |
| INT-02 | Transferência R$ 200 entre contas próprias | Saldo origem -200, destino +200, consolidado inalterado; não contabilizar como receita/despesa |
| INT-03 | Reenvio da mesma operação após timeout | Uma única gravação efetiva por chave de idempotência e grupo |
| INT-04 | Duas edições concorrentes | Conflito detectado; sem sobrescrita silenciosa |
| INT-05 | Compra de cartão R$ 100 em três parcelas | Soma exata R$ 100; distribuição determinística do centavo residual; pagamento da fatura sem duplicar despesa |
| INT-06 | Recorrência executada duas vezes no mesmo período | Uma ocorrência por chave; previsão e realizado não duplicados |
| INT-07 | Alimentação paga com VA/VR | Preservar categoria alimentação e meio de pagamento; saldo do benefício separado de caixa livre; sem lista de compras |
| INT-08 | Fechamento e correção posterior | Histórico rastreável; política de reabertura conforme decisões vigentes, não inventar regra |
| MIG-01 | Importar duas vezes o mesmo lote | Sem duplicação; relatório de aceitos, rejeitados e ambiguidades |
| MIG-02 | Comparar origem e destino por grupo, conta e mês | Contagens e somas em centavos reconciliadas; divergências explicadas antes de corte |
| REC-01 | Restaurar backup em ambiente isolado | Reconciliar totais, vínculos e permissões; registrar tempo e perda efetiva |
| REC-02 | Revogar membro e restaurar backup anterior | Não ressuscitar acesso revogado; revalidar autorização antes de disponibilizar |

## Dependências e sequência proposta
P0: identidade, associação ativa, papéis e isolamento (SEC-01–08). P1: contas, lançamentos, transações atômicas, idempotência e trilha. P2: cartões, recorrências, projeções e benefícios conforme escopo aprovado. P3: importação ensaiada, reconciliação e restauração. Não executar em produção nem usar dados reais nos testes iniciais. Não introduzir rateio ou lista de compras.

## Critérios de início versus liberação
Antes de iniciar: aprovar arquitetura e escopo reconciliado, definir responsável e teto de gasto da construção. Durante desenvolvimento: implementar testes acima, escolher mecanismo de backup e medir RPO/RTO; proposta inicial para discussão RPO 24h e RTO 8h, não garantia de fornecedor. Antes de produção: restauração demonstrada, reconciliação sem divergência inexplicada, isolamento e revogação comprovados, rollback ensaiado. Manter origem intacta até aceite de migração; não importar dados sem vínculo inequívoco.

## Limitações
Não houve inspeção nova do motor legado nesta rodada; estes critérios são propostas de qualidade, não evidências de comportamento atual. Não fixar regras de competência, fechamento ou parcelas em conflito com baseline. Custos de backup, armazenamento, tráfego e recuperação não verificados permanecem desconhecidos, não zero. Nenhum código, Firebase ou Lovable alterado; zero créditos Lovable.
