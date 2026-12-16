# R2 — validação tarifária parcial e envelope mensal
16/12/2026 03h25 BRT. Adendo, sem substituir baseline ou decisões.

Fontes oficiais consultadas nesta data: https://firebase.google.com/docs/firestore/standard-edition?hl=en (região us-central1 explicitamente indicada), https://firebase.google.com/docs/firestore/pricing e https://cloud.google.com/firestore/pricing. Confirmados USD 0,03/100 mil leituras e USD 0,09/100 mil gravações na edição Standard em Iowa; cota diária 50 mil leituras e 20 mil gravações, uma base elegível por projeto. Não extrapolar para São Paulo. Backup, PITR e restauração exigem faturamento; leituras de índices e listeners podem elevar consumo.

Premissas herdadas de readiness-r2-opex-envelope.md: 30 dias, 1200 leituras e 120 gravações/família/dia, câmbio hipotético R$5,50/USD, sem cota para orçamento conservador. Reservas PO de hospedagem, armazenamento/tráfego, backup, autenticação, domínio, observabilidade e suporte: R$140/390/1510 (somas verificadas). Fórmula: (reservas + famílias × 30 × (1200 × 0,03 + 120 × 0,09)/100000 × 5,50) × 1,20.

| Famílias | Operações BRL | Envelope BRL/mês |
|---:|---:|---:|
| 10 | 0.77 | 168.93 |
| 100 | 7.72 | 477.27 |
| 1000 | 77.22 | 1904.66 |

Não é cotação integral nem teto aprovado. Região real, impostos, exclusões, volume de índices, preços dos demais serviços e custo monetário dos créditos continuam desconhecidos; reservas não equivalem a tarifas. Não inclui IA ou integração bancária M2. Validar região e custos antes de compromisso financeiro, medir durante piloto. Correção R3 vigente: 110–240 créditos detalhados, não cumulativos com 45–113 compactos. Nenhuma alteração funcional ou autorização de construção.