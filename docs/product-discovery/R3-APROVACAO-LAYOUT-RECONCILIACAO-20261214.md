# R3 — pauta única e alternativas de layout
14/12/2026 17h26 Brasília. Proposta PO, não aprovação. Adendo não substitutivo: DEC-001–017, GOV-PCF-012 e V1.8/AUD-078 prevalecem.

## Evidência recuperada
- readiness-r3-precedence-2026-12-13.md, blob 06e0f5418695780d75c0148a4483f11a963fa3e4.
- readiness-r2-opex-budget-gate.md, blob b85bda1704a9c37752b6dfbe12ff7cda68c778e2.
- R2-SEG-INTEGRIDADE-CRITERIOS-20261214.md, blob bb39d0d1cd0bfcaea6152d4422ffb8dfc41d2438.
- Pesquisa no branch padrão por AUD-078, DEC-017 e GOV-PCF-012 retornou zero resultados. Não prova ausência na branch documental. Baseline não reconciliada.

## Pauta única (não executar)
| Gate | Proposta PO | Momento |
|---|---|---|
| G1 | Fatura agregada mínima no MVP, sem exigir detalhamento de compras; confirmar compatibilidade com baseline | antes do pacote financeiro |
| G3 | Preservar autoria histórica, reatribuir obrigações futuras a membro ativo por administrador, com trilha; revogar acesso do desligado | antes do pacote de grupos |
| G4 | P0 somente inventário, preferencialmente leitura sem créditos; se Lovable necessário, teto separado de 8 créditos sujeito a autorização | antes de P0 |
| G5 | Não somar estimativas parciais 45–115 e globais 110–245; usar 245 apenas como limite candidato de planejamento, recalibrar após P0 | antes da implementação |
| G6 | Escolher layout abaixo | antes da implementação visual |
| G7 | Recuperar baseline ou aprovar substituto rastreável, sem presumir conteúdo de DEC-001–017 | antes dos requisitos afetados |

## Alternativas de layout (wireframes textuais, não arte final)
Todas: Conectta — Gestão Financeira Inteligente; Inter, #0A1F44, #D46A2E, #F5E6D7, #E9EDF4; logo ascendente com curva e ponto laranja; ícones lineares com acentos laranja. Sem lista de compras nem rateio. Alimentação e VA/VR preservados.

A — Painel de controle (recomendação PO): cabeçalho grupo/período; saldo e compromissos; receitas/despesas; próximos vencimentos; alimentação e VA/VR; atalhos lançamento e objetivos. Mobile: cartões empilhados e navegação inferior.
B — Calendário financeiro: cabeçalho grupo/período; agenda de vencimentos e recebimentos; resumo mensal lateral; alimentação e VA/VR em cartões; mobile com agenda em lista cronológica.
C — Visão familiar: cabeçalho grupo/período; total consolidado; filtros por responsável autorizado; compromissos e objetivos; alimentação e VA/VR; mobile com filtros recolhíveis. Não expor dados de outro grupo.

Aceite comum: totais iguais entre alternativas para mesma base e filtros; contraste acessível; navegação por teclado; sem informação dependente exclusivamente de cor; revogação de acesso no servidor; estados vazio, erro e carregamento; valores em BRL. INPI e vetores não bloqueiam inventário.

## Regressão aritmética OPEX
Fórmula herdada 1,2*(reservas + N*0,07722). Reservas 140/390/1510 BRL. Resultados arredondados 168,93 / 477,27 / 1904,66 BRL mensais. Não são cotações; tributos e tarifas desconhecidos. Referências oficiais herdadas: https://firebase.google.com/docs/firestore/pricing e https://cloud.google.com/firestore/pricing. Validar antes da contratação.

## Parecer
NO-GO implementação; P0 pode ser autorizado independentemente. Não exigir homologação de software inexistente. Word/Excel, verificação visual e reconciliação integral pendentes. Nenhum código, Firebase, Lovable, merge ou crédito alterado.