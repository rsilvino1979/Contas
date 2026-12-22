# QA-FINAL-012 — Reconstrução parcial rastreável da baseline
22/12/2026 03:19 BRT. Proposta PO, não cópia certificada da AUD-078. Preserva DEC-001–017 e GOV-PCF-012. Complementa QA-FINAL-010/011 e AUD-REG-012.
## Evidência direta recuperada
Commit 82c61c7bcf50a83929da8ef9f3a943ca0ea29db8:
| Arquivo | Blob | Cobertura candidata |
|---|---|---|
| docs/04-requirements/MF-001-motor-financeiro-v1.md | adfcb7afb023af462167d141e3955da8d90b388a | MF-001.01–12; MF-002–004 |
| docs/04-requirements/MF-005-recorrencias-v1.md | f60979a163fc6e1ebded6b3d93e57ef4766cb802 | MF-005.01–12; QA-REC-001–008 |
| docs/04-requirements/MF-006-MF-007-planejamento-orcamento-v1.md | 71f202b13df870a5ea3c86b2e42383f0a9aa4454 | MF-006.01–12; MF-007.01–15 |
| docs/04-requirements/MF-010-MF-012-dashboard-pendencias-fechamento-v1.md | 15b9d1d61dca49029cb067254eca1a488b4407d0 | MF-010.01–12; MF-011.01–14; MF-012.01–12 |
## Precedência e testes adicionais
- P2: competência dezembro, pagamento janeiro: obrigação em dezembro, caixa em janeiro; saldo inicial não é receita. Pagamento integral padrão; parcial somente elegibilidade DEC-013, não generalizar exemplo MF-001.06.
- P3: série fixa não exige confirmação mensal; variável 500 prevista e 615 confirmada preserva baseline; projeção 615, desvio -115; não somar 1115. Reajuste julho preserva janeiro–junho. Parcela finita não gera ocorrência extra. Encerramento não extingue dívida constituída. Vencimento inexistente exige regra explícita.
- P4: reserva 2000 dentro de saldo 8450 não cria ativo adicional. Alertas deduplicados; adiar alerta não extingue obrigação. Novo mês não depende de fechamento anterior. Conta aberta conserva vencimento original.
- Alimentação e VA/VR: limite 3300, VA 1500, conta monetária 1800; consumo VA 1200 e monetário 1000 deixa orçamento 1100, VA 300, conta 800. Farmácia inelegível de 900 não pode consumir VA. Teste de referência para evolução de envelopes, sem antecipar módulo avançado.
- Planejamento anual, envelopes avançados, fechamento completo e demais capacidades candidatas não ganham aprovação automática por constarem em MF. Cartões M1 conforme DEC-015; split futuro; lista de compras excluída.
## Recuperação — complemento técnico candidato
Fonte consultada 22/12/2026: https://firebase.google.com/docs/firestore/backups e https://firebase.google.com/docs/firestore/pitr e https://firebase.google.com/docs/firestore/pricing.
Backup inclui dados e índices, não políticas TTL; restauração em novo banco. P5 deve validar regras/IAM, TTL quando aplicável, vínculos de autenticação e isolamento antes de liberar tráfego. PITR até sete dias após maturação da janela, não substitui backup. Proposta de meta piloto: RPO até 24h com backup diário, RTO até 8h medido em ensaio; não promessa do fornecedor. P0 valida região, edição, Blaze e custos; P5 mede recuperação e reconcilia. Custos de PITR, retenção e restauração separados; não presumir zero nem somar novamente itens já orçados.
## Gate
Ainda falta original AUD-078, cobertura MF restantes e comparação integral com consolidados. Testes especificados, não executados. Aprovação única deve aceitar lacunas residuais ou exigir recuperação; nenhuma autorização presumida. Sem código, merge, Firebase ou Lovable.
