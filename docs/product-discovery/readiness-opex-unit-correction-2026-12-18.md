# R2 — correção de unidade OPEX | 18/12/2026 16h20 BRT

Adendo sem substituir AUD-078 ou decisões vigentes. Fonte consultada em 18/12: https://cloud.google.com/firestore/pricing?hl=pt-br e https://firebase.google.com/docs/firestore/pricing. A tabela recuperada apresenta 0,000205479 USD/GiB para armazenamento/PITR e 0,000041096 para backup, sem explicitar período na célula recuperada. Não interpretar como tarifa mensal. Hipótese de conversão horária ×730: 0,15 e 0,03 USD/GiB-mês respectivamente; confirmar SKU regional e unidade em P0. Restauração 0,20 USD/GiB eventual. Região São Paulo disponível, não confirmada como região contratada.

## Cenários parciais conservadores (proposta)
30 dias, 1200 leituras e 120 gravações por família/dia, sem franquia, câmbio hipotético 5,50, quatro cópias integrais equivalentes, PITR igual ao banco. Banco médio hipotético 1/5/25 GiB para 10/100/1000 famílias. Fórmula BRL mensal = 5,50 × [30 × famílias × (1200×0,03 +120×0,09)/100000 + GiB × (0,15+0,15+4×0,03)].

| Famílias | Operações BRL | Armazenamento e recuperação BRL | Subtotal BRL | Restore eventual BRL |
|---:|---:|---:|---:|---:|
| 10 | 0,77 | 2,31 | 3,08 | 1,10 |
| 100 | 7,72 | 11,55 | 19,27 | 5,50 |
| 1000 | 77,22 | 57,75 | 134,97 | 27,50 |

Exclusões, índices adicionais, tráfego, impostos, hospedagem, autenticação, domínio, suporte e observabilidade não dimensionados neste subtotal; não são zero. Substituir reservas equivalentes, nunca somar em duplicidade. Não é orçamento aprovado. Gate anterior a7c0a6408ed6f003e61a3275c37a92d03d96fcaf preservado. P0 somente leitura condicionado à autorização; P1–P5 não autorizados. Nenhuma alteração de código, Firebase ou Lovable.
