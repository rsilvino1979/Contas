# R2 — envelope monetário e gate de orçamento
12/12/2026, 06h19 Brasília. Proposta PO, não cotação, aprovação ou homologação. Complementa sem substituir AUD-041 e readiness-r2-opex-envelope.md (blob aa659185b6988ae025477f1cb05de5f3d53eb639). Preserva DEC-001–017 e GOV-PCF-012.

## Consolidação calculada
Valores mensais BRL, 30 dias, câmbio hipotético 5,50, sem cota gratuita para prudência. Tarifas ilustrativas e reservas herdadas do adendo R2, não verificadas regionalmente.
| Componente | 10 famílias | 100 famílias | 1000 famílias |
|---|---:|---:|---:|
| Leituras/gravações | 0,77 | 7,72 | 77,22 |
| Hospedagem | 30 | 80 | 250 |
| Armazenamento/tráfego | 10 | 30 | 150 |
| Backup | 15 | 40 | 150 |
| Autenticação | 10 | 30 | 150 |
| Domínio | 10 | 10 | 10 |
| Observabilidade | 15 | 50 | 200 |
| Suporte | 50 | 150 | 600 |
| Subtotal | 140,77 | 397,72 | 1587,22 |
| Reserva 20% | 28,15 | 79,54 | 317,44 |
| Envelope conhecido | 168,93 | 477,27 | 1904,66 |
| Por família | 16,89 | 4,77 | 1,90 |

Fórmula sem arredondamento intermediário: 1,2*(soma reservas + N*0,07722). Com cota elegível: 168,00 / 472,16 / 1898,13. Sensibilidade: duplicar operações sem cota resulta em 169,85 / 486,53 / 1997,33, mantendo reservas fixas (não previsão de escala). Impostos, tarifas regionais, exclusões, índices adicionais e serviços não identificados permanecem desconhecidos; margem não prova cobertura. IA e integração bancária não incluídas; créditos de construção separados. Não somar novamente armazenamento/tráfego já reservado.

## Gate financeiro
Antes de iniciar: aprovar teto de investimento de construção e arquitetura candidata, sem contratar serviços nesta etapa. Antes de contratar infraestrutura: confirmar região, SKU, plano, moeda, impostos e cobrança de backup/restore; substituir reservas por tarifas ou propostas comerciais; aprovar teto mensal. Durante piloto: medir leituras, gravações, exclusões, bytes e picos por família, testar restauração, revisar projeção semanalmente. Proposta de alertas a 50/80/100% do teto, sem tratar alertas como bloqueio de cobrança. Suspender expansão e revisar consumo ao atingir teto, sem desligar recuperação ou segurança. Fontes de referência herdadas: https://firebase.google.com/docs/firestore/pricing ; https://cloud.google.com/firestore/pricing ; https://firebase.google.com/docs/projects/billing/firebase-pricing-plans . Não houve nova cotação nesta rodada.

## Verificação
Cálculos conferidos por aritmética independente; arredondamento apenas na apresentação. Baseline V1.8/AUD-078 ainda não reconciliada. Nenhuma alteração de código, Firebase ou Lovable. Próximo artefato: planilha com entradas editáveis, fórmulas e indicador de orçamento incompleto quando houver itens desconhecidos.
