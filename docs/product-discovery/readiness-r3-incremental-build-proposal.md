# R3 — proposta incremental de construção
12/12/2026 12h22 BRT — proposta PO, não aprovada. Aditivo, não substitui V1.8/AUD-078, DEC-001–017, GOV-PCF-012 ou R1/R2. Referência R1: blob 0dd6599e7fd3f6fc40ec1fdffae905399f6e1955. Busca de commits AUD-078 retornou lista vazia; não comprova ausência. Nenhuma execução autorizada.

| Pacote | Dependência | Prompt inicial (somente após GO) | Teste de saída | Créditos estimados |
|---|---|---|---|---|
| P0 | GO e baseline reconciliada | Inventarie estrutura e proponha diff mínimo, ambiente isolado e rollback; não altere produção | plano revisado, backup restaurável em teste | 3–8 |
| P1 | P0 | Implemente identidade e associação a grupo, administrador e participante; autorização no servidor | acesso cruzado negado, convite expirado, transferência atômica, revogação | 8–20 |
| P2 | P1 | Implemente catálogo e motor de lançamentos conforme decisões vigentes; valores em centavos, responsável membro ativo, idempotência | duplicidade, arredondamento, edição e histórico, concorrência | 10–25 |
| P3 | P2 | Implemente jornadas financeiras estritamente aprovadas, alimentação e VA/VR; exclua lista de compras; fatura só após G1 | saldos reconciliados, benefício restrito, filtros e totais | 10–25 |
| P4 | P1–P3 e escolha visual | Aplique identidade aprovada e layout escolhido; não modifique regras financeiras | responsividade, acessibilidade, consistência de totais e permissões | 6–15 |
| P5 | P1–P4 | Prepare migração em staging, relatório de rejeições, reconciliação e recuperação | ensaio com dados sintéticos, rollback, restauração e testes de regressão | 8–20 |

Total indicativo 45–113 créditos, hipótese de planejamento, não cotação nem autorização; reestimar após P0. Cada pacote deve registrar diff, testes, riscos e consumo antes de avançar; falha crítica interrompe pacote dependente. M1/M2 não antecipados; escopo final depende da reconciliação. Não exigir testes de software inexistente para GO de construção.

## Três alternativas conceituais (não são mockups)
A: painel familiar com saldo e próximos vencimentos, navegação lateral no desktop. B: agenda financeira com calendário como eixo e resumo de saldos. C: visão por objetivos e contas com resumo familiar e ações rápidas. Todas preservam Conectta, Gestão Financeira Inteligente, Inter, #0A1F44, #D46A2E, #F5E6D7, #E9EDF4, gráfico ascendente com curva e ponto laranja, ícones lineares com acentos. Escolha antes de P4; INPI e vetor pendentes.

## Gates
Antes de iniciar: G4 baseline e não regressão, G1 conflito fatura, G2 limite rateio, G3 regra de saída/assinatura, orçamento e autorização expressa. Durante construção: testes de pacote, escolha visual antes de P4, migração ensaiada antes de dados reais, recuperação e segurança verificadas antes de produção. OPEX é estimativa parcial; desconhecido não é zero. Parecer NO-GO temporário. Nenhum código, Firebase, Lovable, merge ou crédito.