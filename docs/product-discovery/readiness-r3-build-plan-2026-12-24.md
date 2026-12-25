# R3 — plano incremental candidato — 24/12/2026 22:24 BRT
Adendo independente, não substitui AUD-078/V1.8; preservar DEC-001–017 e GOV-PCF-012. Sem autorização de construção. Fontes relidas: readiness-r3-journey-acceptance-2026-12-24.md (blob 90c18a87eea384fa0eec9c250c4b0654fc867589), readiness-r2-technical-gates-2026-12-24.md (blob 1c64197597fedd0636873bffb80bf412b3e4ae06), readiness-r3-budget-regression-2026-12-24.md (blob 97f5f82f2d75d1ced4b493e55c210d8d339d4fab).
## Pacotes e prompts iniciais (não executar)
Cada prompt deve começar: "Implemente somente o pacote autorizado em ambiente isolado, preserve decisões e testes existentes, use dados sintéticos, não publique nem altere produção; reporte diff, testes, regressões e consumo."
| Pacote | Dependência | Prompt específico | Aceite | Créditos min–max |
|---|---|---|---|---|
| P0 | autorização expressa | Inventariar legado e validar arquitetura sem Lovable | mapa de dependências, riscos e escolha técnica | 0–0 |
| P1 | P0 | Implementar identidade, vínculos e papéis server-side, sem UI até aprovação visual | dois grupos isolados, revogação inclusive histórico | 15–30 |
| P2 | P1 | Implementar contas, categorias e motor em centavos | transferências atômicas, idempotência | 20–45 |
| P3 | P2 | Implementar lançamentos, recorrências e parcelas | 10000 = 3333+3333+3334; cancelamento preserva histórico | 20–45 |
| P4 | P1–P3 e layout aprovado | Implementar somente layout escolhido | responsividade e regressão funcional | 15–35 |
| P5 | P3 | Implementar planejamento, alimentação e VA/VR sem lista de compras | sazonalidade e recursos restritos | 15–35 |
| P6 | P4,P5 | Implementar dashboard e pendências | totais reconciliados e filtros | 10–25 |
| P7 | P1–P6 | Ensaiar migração e recuperação isoladas | contagens, totais, rollback, testes negativos | 15–30 |
| Reserva | autorização por desvio | Corrigir regressões comprovadas | evidência antes/depois | 10–25 |
Soma base 110–245; reserva 10–25; total 120–270. Diverge da decomposição histórica 100–225 +20%, mas preserva envelope; não somar reservas. Fatura M1 conforme DEC-015 até resolução explícita do conflito DEC-017; não incluir no orçamento MVP sem decisão.
## Três alternativas conceituais (não são mockups aprovados)
A: painel mensal em três colunas planejado/projetado/realizado, navegação lateral. B: painel centrado em fluxo de caixa e calendário, três valores lado a lado no resumo. C: painel familiar centrado em responsáveis e recursos livres/restritos, com visão mensal comparativa. Todas usam Conectta, Gestão Financeira Inteligente, Inter, #0A1F44 #D46A2E #F5E6D7 #E9EDF4, ícones lineares e símbolo aprovado (não recriar original ausente). Escolha antes de qualquer UI, inclusive P1. INPI e vetores pendentes.
## Regressão de orçamento
Tarifa oficial reconfirmada 24/12 https://docs.lovable.dev/introduction/credit-top-ups : Pro USD15/50, Business USD30/50. Com saldo 0/100/270, câmbio hipotético 5,50, Pro: 247,50–495 / 82,50–330 / 0–0 BRL. Business: 495–990 / 165–660 / 0–0. Saldo ausente = pendente; negativo = inválido. OPEX não é recarga de construção; desconhecidos não são zero.
## Aprovação consolidada
Resolver fase da fatura, arquitetura candidata e teto financeiro; reconciliar baseline e aprovar início. Escolher layout antes da UI. Testes e homologação durante construção, não pré-requisito de software inexistente. NO-GO para construção enquanto baseline e autorização pendentes. Word/Excel originais não certificados; não declarar regressão integral. Nenhum crédito consumido, nenhuma alteração de código, Firebase ou Lovable.
