# Gate de regressão financeira — 18/12/2026 14h25 BRT

Adendo proposto, não substitui V1.8/AUD-078. Reconciliação verificada nesta rodada: blob 77e3cd8f703998ff12f28f9a40fbf8239b96169c. DEC-001–017 e GOV-PCF-012 permanecem vigentes. Os cenários abaixo são testes de aceite propostos, não homologação.

| ID | Cenário | Resultado exigido | Gate |
|---|---|---|---|
| QA-FIN-001 | Conta de R$500 confirmada em R$615 e quitada | Preservar previsão 500, realizado 615, desvio desfavorável 115; uma única baixa integral | P2 |
| QA-FIN-002 | R$1000 em 3 parcelas | 333,33 + 333,33 + 333,34; soma exata; última absorve centavos, proposta técnica | P2 |
| QA-FIN-003 | Repetição da mesma solicitação de baixa | Uma baixa apenas; sem duplicação por retry | P2 |
| QA-FIN-004 | Navegar para mês seguinte com pendência anterior | Navegação livre; pendência preservada sem duplicar despesa | P3 |
| QA-FIN-005 | Saldo livre 8450, reserva 2000, VA 300 | Disponível 6450; reserva não cria ativo; VA separado | P3 |
| QA-FIN-006 | Cancelar recorrência após mês quitado | Histórico intacto; futuras ocorrências não constituídas canceladas | P2 |
| QA-FIN-007 | Fatura simplificada | Sem dupla contagem; M1 vigente DEC-015, antecipação somente por aprovação expressa | M1 ou gate G1 |
| QA-SEC-001 | Participante revogado tenta acessar histórico via ID direto | Negado no servidor, inclusive consultas e escrita; dados permanecem no grupo | P1 |
| QA-MIG-001 | Importar duas vezes lote de teste | Sem duplicação; totais em centavos reconciliados por grupo/mês; rollback ensaiado antes de produção | P0 planejamento / execução posterior |

## Pauta única (proposta, não autorização)
1. Autorizar P0 inventário somente leitura, sem créditos; recuperar AUD-078 e mapear evidência por commit/linhas. Não liberar P1–P5 enquanto lacunas críticas afetarem seus requisitos.
2. G1: manter fatura em M1 (padrão vigente) ou aprovar antecipação mínima explicitamente. Sem rateio, lista de compras ou parcial genérico; preservar alimentação e VA/VR.
3. Aprovar envelope incremental após P0: 45–113 créditos é estimativa anterior, não somar à histórica 110–245; recalibrar e autorizar separadamente. Escolher layout antes da implementação visual, preservando marca Conectta aprovada.

## OPEX — controle de unidade
Fonte consultada 18/12: https://cloud.google.com/firestore/pricing?hl=pt-br . Referência Standard USD 0,03/100 mil leituras, 0,09/100 mil gravações, 0,01/100 mil exclusões; região efetiva não confirmada. Franquia diária não equivale a franquia mensal acumulável. PITR, backup, restauração sem franquia. Não converter tarifas de armazenamento sem confirmar unidade regional; não somar reservas e custos detalhados do mesmo componente. Impostos, tráfego, exclusões e contratação não dimensionados permanecem desconhecidos. Nenhuma alteração de infraestrutura.

## Limites
AUD-078 não certificada; testes não executados; este adendo não certifica Word/Excel nem prontidão integral. Sem merge, código, Firebase ou Lovable.
