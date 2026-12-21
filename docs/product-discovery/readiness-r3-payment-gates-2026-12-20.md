# R3 — aceite financeiro e gates de autorização
20/12/2026 23:21 BRT. Adendo normativo; preserva todos os documentos anteriores, DEC-001–017 e GOV-PCF-012. Não substitui AUD-078.

Fonte direta: docs/08-decisions/DEC-013.md, blob 74a7ce7b08bd4ca3179a219d60fb0c3ac76846ef, linhas 5–11. Prevalece sobre MF-001.06, MF-004.08, MOT-001 e QA-MOT-002 quanto à parcialidade indiscriminada. Antecipação e parcialidade independentes. Casos abaixo são critérios candidatos, não testes executados.

| ID | Entrada | Resultado esperado | Pacote proposto |
|---|---|---|---|
| PAG-001 | Energia prevista 500, confirmada 615 | Liquidar 615, desvio -115 | P2 |
| PAG-002 | Compromisso integral | Ocultar parcial e rejeitar tentativa direta | P2 |
| PAG-003 | Fatura 3500, mínimo informado 525, pagamento 1500 | Saldo 2000 antes de encargos | M1 |
| PAG-004 | Duas fontes elegíveis, soma integral | Saldo zero, atomicidade; não é rateio | P2 |
| PAG-005 | Mínimo ausente | Não inventar mínimo | M1 |
| PAG-006 | Pagamento atípico importado | Preservar fato e sinalizar exceção conciliável | P5 |

## Gates propostos
G0 documentação sem créditos; G1 autorização expressa, baseline reconciliada e envelope; G2 P0 isolado, sem dados reais, interromper se exigir migração não autorizada; G3 P1–P5 com evidências por pacote e aprovação visual antes de P4; G4 produção somente após homologação, segurança e recuperação. Compatibilidade prática é teste de G2, não homologação antecipada. Preservar alimentação e VA/VR; excluir lista de compras; cartões simplificados M1; rateio fora do MVP. Identidade Conectta aprovada em 09/12 preservada.

## Orçamento
78–192 créditos compactos (65–160 + 20%); 120–270 prudencial, alternativas não somáveis. P0 extraordinário e migração não dimensionados. Preço público confirmado 20/12: Pro US$15/50 créditos; https://docs.lovable.dev/introduction/credit-top-ups . A US$1 = R$5,50 hipotéticos, lote R$82,50 antes de tributos. Saldo real desconhecido. OPEX parcial reconciliado 153,30 / 453,03 / 1962,26 BRL por mês para 10/100/1000 famílias; não total definitivo.

NO-GO construção até G1. Regressão integral AUD-078 pendente; nenhuma homologação alegada. Nenhum código, Firebase ou Lovable alterado; zero créditos.