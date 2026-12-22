# QA-FINAL-011 — Matriz de integridade e aceite adversarial
22/12/2026 02:19 BRT. Adendo de proposta PO; não substitui baseline nem decisões. Nenhum teste executado.
## Evidências recuperadas nesta rodada
- 94944e8cd3eefc9cc2aa72975915c48f2ebca9e3, docs/08-decisions/DEC-017.md L3–11: jornada completa, cadastro contextual, recuperação essencial.
- 7ab66fdd1ba028e4a3b8e58e426b6212cade4b1f, docs/08-decisions/DEC-017-complemento-01.md L3–5: MVP único, recorrência fixa/variável e parcelas essenciais.
- 28603d790d3996c0461ce26f65b8751b213e6089, docs/08-decisions/DEC-018.md L3–9: proposta histórica de split, não aprovação; prevalece exclusão do MVP conforme QA-FINAL-010.
- AUD-REG-012 blob b1d210d1ca2ded1810bd763b5b2ca3fe96bd3c50 recuperado. DEC-001–017 e GOV-PCF-012 preservadas.
## Contrato técnico candidato (P0 valida viabilidade; P2 implementa)
Valores em centavos inteiros; operação financeira com identificador idempotente por família; liquidação, movimento de saldo e registro de auditoria em unidade atômica. Autorização por associação ativa no servidor, inclusive em rotinas privilegiadas; não confiar em familyId enviado pelo cliente. Proibir confirmação de pagamento offline sem confirmação do servidor. Projeção separada de realizado; reversão rastreável, sem apagar histórico.
| Teste | Pacote | Entrada sintética | Resultado obrigatório |
|---|---|---|---|
| INT-01 | P2 | dois cliques simultâneos, despesa 10000 centavos | uma liquidação, débito 10000 |
| INT-02 | P2 | transferência 400000 entre contas da família | saldo consolidado invariável; receita/despesa zero |
| INT-03 | P2 | parcela 10000 em 3 | 3333+3333+3334; soma exata |
| INT-04 | P3 | recorrência variável prevista 20000, real 23000 | realizado 23000; previsão não duplicada |
| INT-05 | P3 | cancelar série após ocorrência paga | histórico preservado; futuras canceladas |
| INT-06 | P1/P2 | membro revogado tenta leitura e escrita por API | ambas negadas; histórico intacto |
| INT-07 | P3 | VA/VR 50000, alimentação 12000 | saldo restrito 38000; caixa livre inalterado |
| INT-08 | P2 | falha entre débito e crédito | nenhuma alteração parcial |
| INT-09 | P5 | importar mesmo lote duas vezes | segunda execução não duplica; divergências em quarentena |
| INT-10 | P5 | restaurar cópia em ambiente isolado | contagens, saldos por conta e vínculos reconciliados antes de liberar |
| INT-11 | P2 | conexão perdida após envio | consulta pelo identificador antes de repetir; sem falso sucesso |
| INT-12 | P1/P2 | usuário tenta trocar família no payload | acesso negado inclusive por endpoint privilegiado |
## Evidência externa consultada 22/12/2026
https://firebase.google.com/docs/firestore/manage-data/transactions — transações atômicas, repetição sob concorrência, falha offline.
https://firebase.google.com/docs/firestore/security/rules-conditions — SDK servidor ignora regras de cliente; IAM e autorização explícita necessários. Leituras de regras podem ser faturadas mesmo em negação. P0 medir leituras adicionais e tentativas; OPEX incremental desconhecido, não zero.
## Gates
G0: aprovação expressa, limite P0 e recuperação ou aceitação explícita da lacuna AUD-078. G1: validar arquitetura isolada após autorização. G2: aprovar layout antes de implementação visual. G3: executar testes e homologar antes de produção. Sem lista de compras, split ou antecipação de cartões M1. Sem alteração de código, Firebase, Lovable ou créditos.
