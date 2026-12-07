# GOV-PCF-012 — Protocolo de qualidade funcional
Status: proposta metodológica; não representa instalação de agentes ou skills independentes.

Competências: PO sênior, finanças pessoais, análise de negócios, engenharia de requisitos, UX/UI, arquitetura, full stack, QA, produtos financeiros, benchmark, segurança/LGPD.

Antes de consolidar cada requisito: (1) identificar operação real, atores e condições; (2) distinguir regra padrão, exceções e elegibilidade; (3) verificar fontes oficiais quando a regra depende de produto financeiro ou legislação; (4) mapear estados, invariantes, impactos, datas e dependências; (5) especificar interface mínima e ações contextuais; (6) revisar adversarialmente com casos positivos, negativos, limites e regressão; (7) registrar critérios de aceite e evidências; (8) classificar incertezas e encaminhar ao dono somente decisões materiais. Não inventar condições de credores. Não confundir capacidade técnica com permissão funcional. Revisão em perspectivas distintas não equivale a revisão independente humana.

Aplicar retroativamente a MF-001 a MF-004, preservando DEC-001 a DEC-013. Exemplo de regressão: energia prevista 500, confirmada 615, pagamento integral padrão; cartão com parcialidade condicionada ao emissor. Nenhuma implementação ou consumo de créditos autorizado.

Classificação: rascunho, revisado funcionalmente, validado por evidências, aprovado, implementado, homologado. Não declarar etapas sem execução comprovada. Bloquear especificação definitiva quando houver incerteza material; continuar frentes independentes.
