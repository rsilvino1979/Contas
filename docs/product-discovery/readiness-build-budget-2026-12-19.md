# R3 — Orçamento incremental e gates de construção
19/12/2026 03h18 BRT. Proposta PO provisória; não substitui AUD-078, DEC-001–017 ou GOV-PCF-012. Numeração e conteúdo dos pacotes sujeitos à reconciliação com baseline, sem reabrir decisões.
| Pacote candidato | Dependência | Entrega e gate | Créditos hipotéticos |
|---|---|---|---|
| P0 | autorização | inventário somente leitura, mapa de dados, baseline, região e orçamento | 0 (fora do Lovable) |
| P1 | P0 | identidade de usuário, grupo, papéis, revogação; QA-SEC | 10–25 |
| P2 | P1 | lançamentos, valores em centavos, baixa idempotente, responsáveis; QA-FIN | 15–35 |
| P3 | P2 | parcelas, recorrências, projeções e VA/VR/alimentação; regressão mensal | 15–35 |
| P4 | P3 e aprovação visual | dashboard e navegação mensal; totais reconciliados | 10–25 |
| P5 | P1–P4 | migração, recuperação, regressão e piloto; QA-MIG/REC | 15–40 |
Total 65–160; reserva proposta 20% = 13–32; teto candidato 78–192 créditos. Estimativa de planejamento, não cotação ou autorização. Faturas M1 conforme DEC-015; lista de compras excluída. M2 não detalhar sem baseline.
## Prompts iniciais (não enviar)
P1: Após autorização e inventário P0, implementar apenas isolamento por grupo e papéis conforme gate de segurança; testar revogação e acesso cruzado; não mudar motor financeiro.
P2: Implementar somente lançamentos e baixa atômica conforme contrato de concorrência; usar centavos inteiros e testar reenvio, conflito e falha de rede.
P3: Implementar somente regras aprovadas de parcelas, recorrência, projeção, alimentação e VA/VR; testar virada de mês, cancelamento e preservação histórica.
P4: Após escolha de layout, implementar dashboard com totais reconciliados e navegação; não alterar regras financeiras.
P5: Executar migração em ambiente isolado, reconciliar totais e testar recuperação antes de publicação; não tocar produção sem autorização.
## Controle
Registrar consumo real antes/depois de cada pacote, diferença, commit e testes; interromper antes de exceder teto aprovado, ou se houver regressão crítica. Não confundir créditos de construção com custos de execução. Fonte consultada 19/12/2026: https://docs.lovable.dev/features/people (limites de build por membro, run separado); https://docs.lovable.dev/features/create-documents (gerar Word/Excel no Lovable consome créditos; produzir fora).
## Layouts candidatos (mesma identidade aprovada)
A: painel mensal com cards de saldo e contas, lista de vencimentos abaixo. B: calendário mensal central com resumo lateral responsivo. C: visão familiar com totais e agrupamento por responsável, mantendo navegação mensal. Todos usam Conectta, Gestão Financeira Inteligente, Inter, #0A1F44 #D46A2E #F5E6D7 #E9EDF4, ícones lineares e logo ascendente aprovado; escolha antes de implementação visual, sem alterar marca.
## Limites
Busca AUD-078 no código da branch padrão retornou vazia; não comprova ausência na branch documental. OPEX anterior confirmado por blob b2de6db7c12e21503484524ba5610d148b984de3. Não certificar preservação integral nem homologação. GO condicionado P0; P1–P5 não autorizados. Nenhum crédito consumido, sem merge ou alteração de código.