# R2 — adendo de verificação aritmética e orçamento paramétrico
10/12/2026 08h26 BRT. Proposta aditiva; não substitui R1–R3 nem autoriza construção.
A fórmula publicada em R2 é mantida, e os exemplos numéricos foram conferidos. Com 30 dias, 1200 leituras e 120 gravações por família/dia, USD 0,03/100 mil leituras e USD 0,09/100 mil gravações, câmbio hipotético 5,50 e cota elegível 50 mil/20 mil por dia:
| Famílias | USD com cota | BRL com cota | USD sem cota | BRL sem cota |
|---|---:|---:|---:|---:|
| 10 | 0 | 0 | 0,1404 | 0,7722 |
| 100 | 0,63 | 3,465 | 1,404 | 7,722 |
| 1000 | 13,05 | 71,775 | 14,04 | 77,22 |
Revisão independente: para 1000 famílias, leituras 1.150.000 excedentes/dia e gravações 100.000 excedentes/dia; custo diário USD 0,435. Os exemplos com cota estão corretos; sem cota também. Não há correção numérica necessária em R2. Já a soma dos máximos dos pacotes R3 é 245 e dos mínimos 110.
## Envelope de planejamento mensal (BRL, não cotação)
Reservas hipotéticas, não tarifas de fornecedores: para 10/100/1000 famílias respectivamente, hospedagem 30/80/250; armazenamento e tráfego 10/30/150; backup 15/40/150; autenticação 10/30/150; domínio 10/10/10; observabilidade 15/50/200; suporte 50/150/600. Somar operações sem cota e margem de 20% sobre subtotal. Impostos, preços regionais e serviços não identificados continuam desconhecidos; não declarar OPEX integral confirmado. Fonte das operações: https://cloud.google.com/firestore/pricing (referência R2, não verificação regional). Reservas são propostas PO, editáveis, não preços de mercado. Não inclui créditos de construção, IA ou integração bancária M2.
Gate: validar tarifas e teto antes de compromisso financeiro; medição real durante piloto. Baseline V1.8/AUD-078 ainda não localizada. Nenhuma alteração de implementação.