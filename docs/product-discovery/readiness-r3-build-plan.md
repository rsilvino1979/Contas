# R3 — plano incremental de construção (proposta)
10/12/2026 06h25 BRT. Complemento aditivo a R1/R2; não autoriza execução. DEC-001–017 e GOV-PCF-012 preservadas. V1.8/AUD-078 ainda não reconciliada. Estimativas de créditos são hipóteses de planejamento, não cotação nem consumo.

| Pacote | Dependências | Entrega e teste de saída | Créditos hipotéticos |
|---|---|---|---|
| P01 Fundação | aprovação arquitetura | ambiente isolado, identidade, família, membros, contas; teste acesso cruzado e revogação | 10–20 |
| P02 Catálogos e motor | P01 | categorias configuráveis, centavos inteiros, estados e correções; teste histórico e invariantes | 15–30 |
| P03 Receitas e despesas | P02 | jornadas completas, pagamento integral e exceções autorizadas; teste previsto 500/real 615 | 15–30 |
| P04 Recorrências e transferências | P03 | idempotência, parcelas, duas pernas atômicas; teste repetição e mudança de exercício | 15–30 |
| P05 Alimentação e VA/VR | P04 | saldos restritos, orçamento alimentação, sem lista de compras; teste VA não cobre aluguel | 5–15 |
| P06 Planejamento e orçamento | P04–05 | mensal/anual, insuficiência, continuidade; teste saldo e projeção sem duplicação | 10–25 |
| P07 Fatura simplificada | P03–04, resolução DEC-015/017 | fatura agregada e liquidação; teste parcial elegível e refinanciamento | 10–20 |
| P08 Dashboard e busca | P05–07, layout aprovado | totais reconciliados, filtros, pendências e busca real | 10–25 |
| P09 Migração e recuperação | P01–08 | simulação, quarentena, reconciliação e restauração isolada | 10–25 |
| P10 Regressão e preparação piloto | P01–09 | testes integrados, isolamento, documentação e medição de consumo | 10–25 |

Total hipotético: 110–245 créditos; sem preço monetário confirmado, sem incluir M1/M2. Cada pacote pode ser dividido em rodadas menores, com parada após teste e revisão de diff. Não executar automaticamente nem consumir créditos nesta preparação.

## Prompts iniciais (somente após autorização)
Prefixo obrigatório para todos: "Execute apenas o pacote indicado. Leia R1, R2, decisões DEC-001–017 e GOV-PCF-012. Preserve funcionalidades e dados existentes. Não avance ao pacote seguinte. Use dados sintéticos, não publique nem altere produção. Apresente arquivos alterados, testes executados, resultados e pendências; não declare homologação. Se houver conflito, pare antes de modificar a regra."
- P01: "Valide compatibilidade da arquitetura aprovada, implemente isolamento por família e acesso por membro em ambiente de teste. Prove negação de acesso cruzado e revogação."
- P02: "Implemente catálogo contextual e motor monetário em centavos, com estados separados e correções rastreáveis. Teste invariantes e histórico."
- P03–P07: "Implemente somente a jornada do pacote, usando os critérios R1 e invariantes R2. Teste criação, consulta, alteração, estorno, autorização, erro e persistência."
- P08: "Use exclusivamente o layout aprovado e a identidade Conectta. Dashboard e busca devem consultar dados reais autorizados; compare totais com o motor."
- P09–P10: "Simule migração e restauração em ambiente isolado; reconcilie contagens e valores; execute regressão e documente evidências sem dados pessoais."

## Layout: três alternativas de organização, não de identidade
A: painel de controle com resumo, fluxo e pendências em primeiro plano. B: painel orientado ao calendário e compromissos, resumo persistente. C: painel familiar com visão consolidada e filtros por integrante, mantendo fluxo e pendências. Todas usam Conectta, slogan Gestão Financeira Inteligente, Inter, gráfico ascendente com curva e ponto laranja, #0A1F44 #D46A2E #F5E6D7 #E9EDF4, ícones lineares e degradês controlados. São propostas textuais; mockups e aprovação visual antes de P08. Não promover metas M1 a MVP por causa do mockup.

## Aprovação única a consolidar
1. Confirmar núcleo de fatura no MVP diante de DEC-015/017.
2. Confirmar responsabilidade/pagador e rateio opcional (DEC-018 candidata).
3. Confirmar arquitetura após verificação de compatibilidade, metas RPO/RTO propostas e teto de investimento.
4. Aprovar escopo reconciliado e autorizar expressamente início. Layout pode ser aprovado durante desenvolvimento antes de P08.

## Gates
Início: baseline reconciliada, conflitos resolvidos, arquitetura viável, teto aprovado e autorização. Durante construção: testes por pacote, layout antes da implementação visual, medição OPEX, migração simulada e recuperação. Produção: homologação integrada, segurança, restauração, orçamento operacional e corte aprovado. INPI e vetores pendentes não impedem preparação. Parecer atual NO-GO temporário por documentação/decisão, não por falta de homologação de software inexistente.
R3 parcial: plano entregue; Word/Excel, OPEX integral e reconciliação ainda pendentes. Nenhuma alteração de código ou consumo de créditos.

## Adendo visual aprovado — 11/12/2026 02h24 BRT
Renato aprovou a disponibilidade dos temas claro, escuro e automático. Preservar a penúltima referência visual aprovada; a última versão divergente não é referência. O tema claro mantém a identidade aprovada; o escuro adapta superfícies, textos e contraste sem redesenhar marca. Automático acompanha o sistema; preferência persistida por usuário. Proposta PO: preparar tokens semânticos em P01/P02 e validar os três temas em P08, sem novo módulo nem aumento automático da faixa de créditos. Critérios planejados: alternância sem perda de estado ou dados, persistência após recarga, mudança do sistema refletida em automático, contraste WCAG AA (4,5:1 texto normal, 3:1 texto grande), estados de erro e gráficos legíveis sem depender apenas de cor. As três alternativas A/B/C devem manter a mesma marca e demonstrar ambos os temas antes da implementação visual. Arquivo gráfico original ainda não confirmado; não reconstruir como se fosse idêntico. Aprovação da disponibilidade dos temas não equivale à homologação ou aprovação dos detalhes técnicos.
