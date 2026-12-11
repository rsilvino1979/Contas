# R3 — adendo de gates e rastreabilidade
11/12/2026 08h25 BRT. Proposta PO aditiva, sem substituir R1–R3 ou decisões aprovadas.
## Matriz de cobertura e testes planejados
| Lacuna | Pacote | Critério de saída |
|---|---|---|
| Responsável e pagador (DEC-018 candidata) | P03 | responsável A, pagador B, despesa 600: consolidado 600; filtros distinguem ambos |
| Rateio opcional, sujeito à aprovação única | P03 se aprovado | 300+180+120=600; rejeitar soma divergente; sem compensação automática; ausência não inventa valores |
| Continuidade MF-012 | P06 | virada mensal sem fechamento; saldo inicial não é receita; vencidos permanecem |
| Portabilidade mínima | P09 | exportar, restaurar isoladamente e reconciliar contagem e centavos |
| Temas aprovados | P01/P02/P08 | tokens, persistência, contraste e mudança automática conforme adendo R3 |
## Gates separados
- G0 início: recuperar baseline ou aprovar explicitamente substituto reconciliado, resolver conflito DEC-015/017 e alcance DEC-018, validar viabilidade arquitetural, aprovar teto e autorização expressa. Não presumir aprovação.
- G1 durante construção: critérios por pacote, teste de isolamento, escolha entre layouts A/B/C antes de implementação visual, confirmar tarifas e medir consumo antes de compromisso operacional.
- G2 produção: homologação integrada, migração e restauração, segurança e orçamento real.
- INPI e vetores: pendências comerciais/visuais; não impedem G0.
## Controle de orçamento
Envelope R2 sem franquia, margem 20%: 10 famílias R$168,93; 100 R$477,27; 1000 R$1904,66. Reservas hipotéticas; tributos e serviços desconhecidos não incluídos. Não tratar como teto aprovado. Créditos R3 110–245; rateio não implica aumento automático, reestimar somente se aprovado.
## Rastreabilidade
R1 blob 958966b4f19b7b2b650dd79f750c95bfd709e33e; R2 técnico ba6f6c493ddc1e973fd154a6ff5a1707bac1f3b7; R2 OPEX aa659185b6988ae025477f1cb05de5f3d53eb639; R3 85eaade5d6b8bb016cb69f749c07448f6e29f5b5. Blobs não são commits. Baseline V1.8/AUD-078 não recuperada. Word/Excel ainda pendentes. NO-GO para início, sem exigir homologação prévia. Nenhum código ou crédito.
