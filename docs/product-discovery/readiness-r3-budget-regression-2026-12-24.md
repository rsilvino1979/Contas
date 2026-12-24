# R3 — contrato de regressão do orçamento
24/12/2026 04:19 BRT. Adendo não substitutivo; proposta PO, não homologação.

Fonte documental: readiness-r3-regression-index-2026-12-20.md, blob de2beeacd282c85314f177336e9c584da06c30fa. Preservar DEC-001 a DEC-017 e GOV-PCF-012; reconciliação integral ainda pendente. Sem lista de compras; alimentação e VA/VR mantidos.

## Contrato de cálculo
Envelope histórico candidato: 120–270 créditos (100–225 + reserva 20%). Não somar faixas históricas. Fonte pública consultada 24/12: https://docs.lovable.dev/introduction/credit-top-ups — Pro USD 15/50, Business USD 30/50. Saldo, câmbio, plano e encargos reais não confirmados. Fórmula proposta por extremo: IF(COUNT(saldo,demanda,lote,preco,cambio)<5,"Pendente",IF(OR(saldo<0,demanda<0,lote<=0,preco<=0,cambio<=0),"Entrada inválida",ROUND(ROUNDUP(MAX(0,demanda-saldo)/lote,0)*preco*cambio,2))). Nomes representam células ou intervalos nomeados; adaptar ao Excel existente. Validar inteiros para créditos e lote; plano Free não permite recarga. Encargos separados; desconhecido não é zero.

| Saldo | Pro, câmbio hipotético 5,50, lote 50 | Business, mesmas premissas |
|---|---|---|
| 0 | R$ 247,50–495,00 | R$ 495–990 |
| 100 | R$ 82,50–330,00 | R$ 165–660 |
| 270 | R$ 0–0 | R$ 0–0 |
| ausente | Pendente | Pendente |
| -1 | Entrada inválida | Entrada inválida |

Lote zero, preço negativo ou câmbio zero: inválido. Câmbio ausente: pendente. Não inclui assinatura, tributos ou spread. OPEX separado de construção; total incompleto deve ser sinalizado quando qualquer componente obrigatório estiver desconhecido.

## Gate visual
Escolher uma de três alternativas antes de qualquer implementação visual, inclusive P1 se contiver interface. P0 isolado somente após autorização expressa. Preservar marca Conectta, slogan Gestão Financeira Inteligente, Inter, #0A1F44 #D46A2E #F5E6D7 #E9EDF4 e símbolo aprovado. INPI e vetores pendentes. Não reconstruir logo como se fosse original.

## Limites
Arquivos Word/Excel anteriores não disponíveis no diretório local desta execução; busca na biblioteca não recuperou revisões 018/017. Não declarar correção, inspeção visual ou certificação desses arquivos. AUD-078 não reconciliada. NO-GO para construção; homologação funcional durante desenvolvimento. Nenhum crédito ou alteração de código/Firebase/Lovable.