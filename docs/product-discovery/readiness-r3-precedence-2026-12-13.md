# R3 — precedência e gates reconciliados
13/12/2026 03h22 BRT. Adendo documental; não substitui DEC-001–017, GOV-PCF-012 ou baseline.

## Precedência
- A pauta de 12/12 prevalece sobre a candidatura de rateio no adendo de 11/12: rateio excluído do MVP; remover seu teste como condição de GO. Lista de compras excluída; alimentação e VA/VR mantidos.
- Responsável único membro autorizado; não confundir com pagador. Teste de despesa R$600 com responsável A e pagador B: total consolidado R$600, sem duplicação; filtros distintos. Separação de pagador é proposta a reconciliar com DEC-018, não decisão nova.
- P0 significa inventário e plano, sem alteração de produção. A exigência de baseline reconciliada para P0 no plano incremental conflita com a pauta posterior: inventário pode ser autorizado separadamente, mas implementação de requisitos afetados não pode preceder reconciliação. Nesta auditoria nenhum P0 Lovable autorizado.
- G1 fatura agregada mínima versus compras individuais e G3 tratamento de obrigações futuras após saída são propostas para aprovação única. Preservar histórico sem conceder acesso ao desligado.

## Gate operacional
| Marco | Condição | Situação |
|---|---|---|
| Preparação | recuperar baseline ou substituto explicitamente aprovado; consolidar Word/Excel e OPEX | pendente |
| Início P0 | autorização expressa e teto 3–8 créditos (estimativa) | não autorizado |
| P1–P3 | inventário, reconciliação por requisito, arquitetura viável, decisões G1/G3 e orçamento | pendente |
| P4 | escolha de layout A/B/C, identidade preservada | pendente |
| Produção | testes integrados, segurança, migração, recuperação, LGPD e custo real | futuro |

Faixas 45–113 e 110–245 não somáveis; recalibrar após inventário. Nenhuma homologação de software inexistente exigida para início. INPI e vetores não impedem inventário. Parecer NO-GO para implementação até autorização e resolução dos gates aplicáveis. Fontes: readiness-r3-gate-addendum.md, readiness-go-decision-2026-12-12.md, readiness-r3-incremental-build-proposal.md. Nenhum código, Firebase, Lovable ou merge alterado.