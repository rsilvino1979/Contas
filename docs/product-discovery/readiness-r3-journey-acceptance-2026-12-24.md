# R3 — contrato candidato de aceite por jornada
24/12/2026 19:25 BRT. Adendo não substitutivo; proposta PO, não aprovação nem homologação. Preservar DEC-001–017 e GOV-PCF-012. AUD-078 integral ainda não reconciliada.
## Evidência documental
DEC-015 (blob 566d2d5e8c72154dcadeb24057c8348a9b9bbb95, linhas 1–5) aprova cartões simplificados M1. DEC-017 (blob e4b56a4bbe830c7399cd3b6a32f53276451bbbf7, linhas 3–9) explicita sequência candidata incluindo fatura. Prevalece M1 até aprovação explícita de mudança de fase; não eliminar requisitos CRT-001–010. README (blob aeb6241b7d526ccc8fdc3a8e128da773cb4b0a69, linhas 5–16) preserva DEC-001–011. Blobs não são SHAs de commit.
## Matriz candidata
| Jornada/fase | Dependência | Aceite verificável durante construção |
|---|---|---|
| Acesso e família/MVP | identidade e vínculo | Criar grupo, convidar participante, revogar acesso; ex-participante não consulta histórico; dados permanecem no grupo. |
| Contas e categorias/MVP | grupo | Criar conta e categoria contextual sem perder formulário; impedir acesso cruzado; saldo inicial não é receita. |
| Receita/despesa/MVP | conta, categoria, responsável | Criar, consultar, corrigir e liquidar; preservar previsto/confirmado/pago e histórico; repetir requisição não duplica lançamento. |
| Transferência/MVP | duas contas autorizadas | Débito e crédito atômicos; saldo consolidado inalterado; não contar como receita/despesa. |
| Recorrência/MVP | lançamento | Alterar só ocorrência ou futuras; cancelar futuras sem apagar histórico; geração repetida não duplica. |
| Parcelamento/MVP | lançamento | Total em centavos igual à soma das parcelas; exibir índice/total; corrigir sem duplicar obrigação. |
| Planejamento/MVP | histórico e calendário | Separar planejado, projetado e realizado; sazonalidade por mês equivalente; ausência de histórico sinalizada. |
| Alimentação e VA/VR/MVP | contas restritas | Separar recursos livres e restritos; pagamento com benefício reduz saldo restrito; sem lista de compras. |
| Dashboard e pendências/MVP | motor financeiro | Totais reconciliam com lançamentos; filtros por mês e responsável; estados vazios e pendências distinguíveis. |
| Recuperação essencial/MVP | persistência e autorização | Exportação mínima e restauração testada em ambiente isolado; conferir contagens e totais; sem dados reais em testes. |
| Fatura simplificada/M1 | contas e motor | Previsão, fechamento, pagamento integral/parcial e saldo; refinanciamento não é pagamento; sem compras individuais. |
| Conciliação, metas, patrimônio, relatórios/M1 | MVP íntegro | Escopo detalhado posterior conforme decisões preservadas. |
| Comercialização, integrações e escala/M2 | M1 e viabilidade | Não antecipar implementação. |
## Gates e decisão consolidada
Única divergência aqui: fase da fatura (M1 aprovado versus sequência candidata MVP). Recomenda-se M1 por precedência da aprovação explícita, sem reabrir funcionalidades. P0 isolado somente após autorização; construção depende de baseline e viabilidade; qualquer implementação visual depende de escolha entre três layouts com identidade Conectta aprovada. Testes funcionais e recuperação durante desenvolvimento, antes de produção, não antes de iniciar. Casos negativos, limites, regressão e evidência por pacote conforme GOV-PCF-012. Nenhum crédito, código, Firebase ou Lovable alterado.
