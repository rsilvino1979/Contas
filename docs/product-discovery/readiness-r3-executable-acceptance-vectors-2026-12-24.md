# R3 — vetores determinísticos de aceite financeiro
24/12/2026 08:23 BRT. Adendo PO, não substitui baseline nem aprova escopo.
Fontes: readiness-r3-baseline-mf-reconstruction-2026-12-22.md (blob 4ceb1a343a1372b6fa586d01fb6b419382039ad5) e readiness-r3-budget-regression-2026-12-24.md (blob 97f5f82f2d75d1ced4b493e55c210d8d339d4fab).
Preservar DEC-001–017 e GOV-PCF-012. Lista de compras excluída; alimentação e VA/VR mantidos.

| ID | Entrada sintética | Resultado esperado | Pacote |
|---|---|---|---|
| QA-V01 | saldo inicial 8450, reserva interna 2000 | patrimônio monetário 8450; livre 6450 | P2/P4 |
| QA-V02 | obrigação 250 dezembro, paga janeiro | competência dezembro 250; saída de caixa janeiro 250; sem duplicação | P2 |
| QA-V03 | previsão 500, confirmação 615 | previsto original 500, projeção atual 615, desvio desfavorável 115 | P3 |
| QA-V04 | 5000 em cinco parcelas iguais | cinco ocorrências de 1000, nenhuma sexta | P3 |
| QA-V05 | VA 1500, dinheiro 1800, orçamento alimentação 3300; consumo VA 1200 e dinheiro 1000 | VA 300, dinheiro 800, orçamento restante 1100 | P2/P4 |
| QA-V06 | após V05, farmácia inelegível 900 via VA | rejeitar sem alterar saldos | P2 |
| QA-V07 | participante removido tenta consultar histórico | negar leitura e escrita inclusive por acesso direto | P0/P5 |
| QA-V08 | repetir mesma requisição de pagamento | um único efeito financeiro | P2 |
| QA-V09 | saldo de créditos 100, demanda 120/270, lote 50, USD15, câmbio 5,50 | R$82,50/R$330 | R3 |
| QA-V10 | saldo ausente ou negativo | Pendente ou Entrada inválida, respectivamente | R3 |

V01–V06 e V09 são derivados aritméticos da documentação; V07–V08 são propostas de testes negativos, não evidência de implementação. V10 exige validação da fórmula real. Todos devem ser executados após autorização no pacote correspondente, exceto regressão de orçamento que precede aprovação final. Nenhuma homologação funcional antecipada. Não incluir cartão no MVP (DEC-015); não generalizar pagamento parcial. Não criar módulo avançado de envelopes por causa de V05.

Gate visual: três alternativas com identidade aprovada antes de implementação visual; P0 isolado após autorização. Sem alteração de código, Firebase, Lovable ou consumo de créditos. AUD-078 e consolidados originais ainda exigem recuperação; este adendo não certifica equivalência. NO-GO temporário.