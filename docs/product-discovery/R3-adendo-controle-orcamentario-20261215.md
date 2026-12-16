# R3 — adendo de controle orçamentário e aprovação
15/12/2026 23h26 Brasília. Proposta aditiva, sem autorização de construção. Preserva DEC-001–017 e GOV-PCF-012.
Fonte direta: readiness-r3-build-plan.md, blob 85eaade5d6b8bb016cb69f749c07448f6e29f5b5.
## Regressão aritmética
| Pacote | Mín | Máx |
|---|---:|---:|
| P01 | 10 | 20 |
| P02 | 15 | 30 |
| P03 | 15 | 30 |
| P04 | 15 | 30 |
| P05 | 5 | 15 |
| P06 | 10 | 25 |
| P07 | 10 | 20 |
| P08 | 10 | 25 |
| P09 | 10 | 25 |
| P10 | 10 | 25 |
| Soma | 110 | 240 |
A soma máxima é 240, não 245. O valor 245 permanece registrado como envelope histórico, com diferença de 5 créditos não alocados; não constitui reserva aprovada. Plano compacto histórico 45–113, não cumulativo. Preço monetário por crédito desconhecido. Consumo nesta rodada zero.
## Pauta única corrigida (proposta)
- Fatura agregada no MVP: resolver conflito DEC-015/017.
- Rateio excluído; responsável único membro ativo. Não solicitar nova aprovação de regra fechada.
- Aprovar arquitetura viável, metas de recuperação e teto de investimento; autorizar início expressamente.
- Layout A painel de controle, B calendário, C família; mesma identidade Conectta e temas claro/escuro/automático; aprovação antes de P08.
## Gates
Início: baseline reconciliada ou substituição explicitamente aprovada, conflito de escopo resolvido, viabilidade e teto aprovados, autorização expressa. Durante construção: testes por pacote, layout, migração simulada, recuperação e medição. Produção: homologação integrada e corte aprovado. Não exigir homologação prévia.
## Controle
V1.8/AUD-078 não reconciliada; Word/Excel ainda pendentes. NO-GO temporário para construção. Não substituir documentos anteriores. Nenhuma alteração funcional, Firebase ou Lovable.
