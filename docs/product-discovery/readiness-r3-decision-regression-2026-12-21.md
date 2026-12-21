# AUD-REG-012 — Regressão direta das decisões
21/12/2026 13:24 BRT. Adendo; não substitui registros anteriores.
Evidência: leitura integral no commit 82c61c7bcf50a83929da8ef9f3a943ca0ea29db8.
| Fonte | Linhas | Controle |
|---|---|---|
| docs/README.md | 5–16 | DEC-001–011 preservadas; alimentação/benefícios sim, lista de compras não |
| docs/08-decisions/DEC-012.md | 3–6 | motor financeiro antes de dependentes |
| docs/08-decisions/DEC-013.md | 5–11 | integral padrão; parcial elegível; importação excepcional conciliável |
| docs/08-decisions/DEC-014.md | 3–5 | GOV-PCF-012 aprovado; sem créditos |
| docs/08-decisions/DEC-015.md | 2–4 | cartões simplificados M1; detalhamento backlog |
| docs/08-decisions/DEC-016.md | 2–5 | simplicidade e usabilidade sem manual |
| docs/08-decisions/DEC-017.md | 3–11 | jornadas completas, classificação detalhada candidata |
| docs/08-decisions/DEC-017-complemento-01.md | 3–5 | único MVP; recorrência e parcelas essenciais |
| docs/09-development/functional-quality-gate.md | 4–10 | revisão adversarial e evidências; homologação posterior |
Conflito resolvido por precedência explícita: DEC-017 menciona fatura na sequência candidata, mas preserva DEC-015 (M1); complemento mantém DEC-015. Não antecipar módulo de cartão. Lançamento doméstico genérico não equivale a gestão de fatura.
Aceite proposto: despesa recorrente variável deve permitir confirmar valor real, editar ocorrência ou futuro sem reescrever histórico, liquidar integralmente e atualizar totais; parcela deve manter vínculo e soma exata; categoria contextual não perde formulário. Testes a executar após autorização.
Busca de commits AUD-078 retornou lista vazia; não comprova inexistência da baseline. Regressão das decisões por leitura concluída; regressão integral de requisitos AUD-078 pendente. P0 isolado somente após autorização; P1–P5 dependem dos gates anteriores. Nenhum código, ambiente, merge ou crédito alterado.