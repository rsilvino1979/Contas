# R1 — Reconciliação incremental de aceites
15/12/2026, 15h18 BRT. Proposta PO aditiva, sem implementação ou homologação. Baseline V1.8/AUD-078 ainda não recuperada integralmente. Preservar DEC-001–017 e GOV-PCF-012.

## Evidências lidas nesta rodada
Snapshot de referência ce9612b52eb21381155580397a6706f935364adf, blobs conforme inventário publicado. Leitura integral por blob:
- [DEC-015](../08-decisions/DEC-015.md): 566d2d5e8c72154dcadeb24057c8348a9b9bbb95.
- [DEC-017](../08-decisions/DEC-017.md): e4b56a4bbe830c7399cd3b6a32f53276451bbbf7.
- [GOV-PCF-012](../09-development/functional-quality-gate.md): 1f2ce0c4fc4d81e1030f8333a1ad4441059839f6.
- MF-001 adfcb7afb023af462167d141e3955da8d90b388a; MF-005 f60979a163fc6e1ebded6b3d93e57ef4766cb802.
- R1 escopo 958966b4f19b7b2b650dd79f750c95bfd709e33e; R1 família 0dd6599e7fd3f6fc40ec1fdffae905399f6e1955.

## Delta normativo para consolidação
R1 anterior propõe rateio candidato; retirar da matriz ativa, mantendo registro histórico. Responsável único e membro ativo obrigatório; não implementar divisão, compensação ou dívida interna. Lista de compras excluída; alimentação e VA/VR preservados.
DEC-015 aprovada situa CRT-001–010 em M1; DEC-017 aprova diretriz de MVP utilizável, mas sequência detalhada é candidata. Não declarar mudança de fase aprovada. Propor núcleo de fatura agregada no MVP para evitar lacuna de fluxo familiar, com decisão única de fase pelo dono; compras individuais continuam backlog.
MF-001.06 exemplo de parcialidade genérica não é aceite vigente: aplicar DEC-013 e elegibilidade. MF-005.05 admite calendário contratual desigual como candidato; MVP simples com parcelas iguais, preservar exceções históricas e não inventar condições contratuais. Não antecipar funcionalidades.
GOV-PCF-012 exige evidências e testes; testes funcionais são gate de entrega, não condição prévia para autorizar construção.

## Casos de regressão incrementais (planejados)
| ID | Entrada | Resultado esperado |
|---|---|---|
| R1-RG-01 | Despesa 500 prevista, 615 confirmada, pagamento integral | Desvio -115; saldo aberto zero após pagamento; baseline 500 |
| R1-RG-02 | Parcial de 300 em despesa não elegível | Rejeitar sem mutação de saldo |
| R1-RG-03 | Fatura elegível 3500, pagamento 1500 | Aberto 2000; caixa reduz 1500; refinanciamento não é liquidação monetária |
| R1-RG-04 | Série de 5 parcelas de 1000 iniciada dezembro | Dezembro 1/5, janeiro 2/5, abril 5/5, maio sem parcela; regeneração não duplica |
| R1-RG-05 | Cancelar recorrência após pagamento atual | Histórico preservado; previsões futuras canceladas; dívida constituída permanece |
| R1-RG-06 | VA 1000, aluguel 800 | Saldo livre não aumenta; benefício restrito não cobre aluguel |
| R1-RG-07 | Membro sai e tenta acessar histórico por ID | Acesso negado; histórico preservado ao grupo |
| R1-RG-08 | Transferência própria 500 | Resultado consolidado zero; contas debitada e creditada atomicamente |
| R1-RG-09 | Responsável externo ou inativo | Novo lançamento rejeitado; referência histórica não apagada |

## Gate
Impedimentos de início: reconciliação baseline, aprovação única da fase de fatura e regras materiais ainda não decididas, arquitetura e orçamento suficientes para autorização. Pendências durante construção: execução dos testes, homologação funcional, seleção entre três layouts antes do pacote visual, vetor e validação comercial antes de lançamento. Identidade Conectta aprovada permanece intacta. Nenhuma alteração de código/Firebase/Lovable, zero créditos. Não declarar R1 integralmente fechada nem GO de implementação.
