# QA-FINAL-035 — Auditoria matemática R3
23/12/2026 02:24 BRT. Adendo, sem substituir baseline ou decisões.
Evidência local: Conectta_R3_orcamento_rev017.xlsx, cinco abas; fórmulas extraídas do XML e entradas lidas. Recálculo independente dos totais numéricos.
| Controle | Piloto | Expansão | Escala |
|---|---:|---:|---:|
| OPEX histórico B18:D18 | 168,93 | 477,27 | 1904,66 |
| Reconciliação B11:D11 | 153,30 | 453,03 | 1962,26 |
| Restauração eventual B17:D17 | 1,10 | 11,00 | 110,00 |
Pacotes histórico: subtotal 65–160; reserva 13–32; total 78–192. Envelope prudencial: subtotal 100–225; reserva 20–45; total 120–270. Não somar envelopes. Ambientes B8:D8 e Reconciliação B15:D15 devem retornar Pendente com entradas vazias; Envelope B18:C18 também, enquanto saldo não informado. Testes de borda propostos para saldo 0/120/270: compra mínima/máxima em BRL respectivamente 247,50/495,00; 0/247,50; 0/0 (câmbio hipotético 5,50, lote 50 a USD 15). Não confundir custo desconhecido com zero. Preços públicos reconsultados: https://docs.lovable.dev/introduction/subscription-plans e https://docs.lovable.dev/introduction/credit-top-ups em 23/12/2026. Sem compra autorizada.
Evidência normativa: AUD-REG-012, blob b1d210d1ca2ded1810bd763b5b2ca3fe96bd3c50, recuperado nesta rodada. DEC-001–017 e GOV-PCF-012 preservados; alimentação e VA/VR sim, lista de compras não. AUD-078 integral ainda não reconciliada. Resultados condicionais inspecionados logicamente, não executados em Excel; certificação visual ainda pendente. NO-GO para construção até aprovação expressa e reconciliação ou aceitação formal da baseline reconstruída. Nenhum código, Firebase, Lovable, merge ou crédito alterado.