# QA-FINAL-010 — Reconciliação DEC-018 e gates
22/12/2026 01:24 BRT. Adendo PO, não substitui decisões nem autoriza construção.

## Evidência direta
- [DEC-018, linhas 3–9](../08-decisions/DEC-018.md), blob c17b9e97d9f3a45bb2d8d21f8e9fd9eb10277611: detalhamento multipessoa e split é proposta, não aprovação integral.
- [DEC-017, linhas 3–11](../08-decisions/DEC-017.md), blob e4b56a4bbe830c7399cd3b6a32f53276451bbbf7.
- [Complemento 01, linhas 3–5](../08-decisions/DEC-017-complemento-01.md), blob 646d53147dbc130cae00a1e448813614be7a719c.
- [AUD-REG-012](readiness-r3-decision-regression-2026-12-21.md), blob b1d210d1ca2ded1810bd763b5b2ca3fe96bd3c50.
- [Inventário imutável](https://github.com/rsilvino1979/Contas/blob/82c61c7bcf50a83929da8ef9f3a943ca0ea29db8/docs/product-discovery/readiness-source-manifest-2026-12-15.md).

## Precedência operacional
Preservar DEC-001–017 e GOV-PCF-012. Não promover a proposta de rateio de DEC-018 a requisito aprovado. MVP: família multipessoa, responsável financeiro membro ativo, autor do lançamento e pagador efetivo identificáveis, conta de origem, histórico preservado. Sem rateio, compensação interna ou dívida automática; evolução futura sem compromisso de fase. Cartão simplificado M1 conforme DEC-015; alimentação e VA/VR no MVP; lista de compras excluída.

## Aceites candidatos (executar após autorização)
| ID | Cenário | Resultado esperado |
|---|---|---|
| FAM-REG-01 | Três membros; despesa R$600 atribuída a A e paga por B | Total familiar R$600 uma única vez; responsável A e pagador B preservados; sem dívida interna |
| FAM-REG-02 | Receita externa R$10000 e transferência interna R$4000 | Receita consolidada R$10000; transferência não duplica receita |
| FAM-REG-03 | Revogação de membro | Acesso inclusive histórico negado; registros financeiros do grupo preservados |
| FAM-REG-04 | Recorrência variável com troca de responsável futuro | Ocorrências passadas intactas; novo responsável ativo nas futuras; sem split |
| FAM-REG-05 | Benefício VA/VR | Saldo restrito separado; alimentação preservada; sem lista de compras |

## Gates
Antes de iniciar: aprovação expressa de Renato, lacunas AUD-078 explicitadas e aceitas ou recuperadas, limite P0 aprovado. P0 isolado: validar viabilidade Firebase/Lovable sem migração automática; interromper se não houver caminho seguro. Antes de qualquer implementação visual: aprovar alternativa de layout, preservar identidade já aprovada. Antes de produção: testes de isolamento, integridade, recuperação e homologação. Não exigir homologação de software inexistente.

## Limites
Baseline integral AUD-078 não recuperada; inventário e regressão normativa não equivalem a ela. Nenhuma alteração de código, Firebase, Lovable ou merge; zero créditos. Este adendo não certifica Word/Excel.
