# R2 — Segurança e integridade: proposta incremental

14/12/2026 06:26 BRT. Adendo não substitutivo à V1.8/AUD-078; DEC-001–017 e GOV-PCF-012 prevalecem. Reconciliação integral pendente. Não autoriza construção.

## Evidência
firestore.rules, blob 719f7584b6c059db19294a5921dbf416d5416761, linhas 9–26: autorização por lista fixa e coleções globais; 28–35: compras e usuários manuais; 37–50: perfis e configurações. Não reproduzir identificadores pessoais. Blob não equivale a commit; configuração efetivamente implantada não verificada.

## Proposta de arquitetura e gates
| Pacote | Dependência | Aceite futuro | Créditos hipotéticos |
|---|---|---|---|
| P0 inventário e baseline | autorização expressa | mapa de coleções, índices, regras, ambientes, backup e decisões reconciliados | 0–5 |
| P1 identidade e grupos | P0 | UID estável, vínculo ativo por grupo, administrador/participante, assinante separado; acesso cruzado negado | 10–25 |
| P2 núcleo financeiro | P1 | valores em centavos, validação de moeda e vínculo, operações atômicas e idempotentes, histórico de correções | 15–35 |
| P3 migração e recuperação | P2 | ensaio isolado, contagens e totais por período e categoria, quarentena de órfãos, restauração ensaiada | 10–25 |
| P4 jornadas e regressão | P3 | alimentação e VA/VR preservados, lista de compras fora do MVP, rateio fora do MVP conforme registro anterior | 10–25 |

Faixa parcial 45–115 créditos, hipótese de planejamento, não cotação nem total do MVP. Nenhum crédito utilizado.

## Testes negativos e invariantes
- T01: usuário autenticado sem vínculo não lê, lista, cria ou altera registros do grupo, inclusive por acesso direto à API.
- T02: revogação bloqueia acesso ao histórico e novas operações; registros permanecem no grupo; novo grupo não herda dados anteriores.
- T03: participante não altera permissões, categorias ou configurações administrativas; transferência de administração não transfere assinatura.
- T04: responsável por nova despesa é membro autorizado; saída preserva autoria histórica e exige regra de reatribuição para obrigações futuras, se não definida na baseline.
- T05: repetição de requisição com mesma chave não duplica lançamento; concorrência não produz saldo inconsistente; alteração deixa trilha auditável.
- T06: migração não sobrescreve origem; comparar contagens, somas em centavos e vínculos; divergência impede corte; restaurar backup em ambiente isolado.
- T07: nenhuma informação financeira sensível em logs, prompts ou documentação pública; autorização verificada no servidor e regras, não apenas UI.

## Prompt inicial proposto (não executar)
Após autorização de P0, inventarie somente em leitura os fluxos e coleções existentes; mapeie cada alteração proposta às decisões vigentes; não modifique código, regras, dados ou configuração até aprovação do pacote correspondente. Entregue matriz de dependências e testes negativos.

## Parecer
NO-GO para implementação até reconciliação documental e autorização expressa. Não exigir testes funcionais de software ainda não construído. Metas RPO/RTO, estratégia de migração e OPEX monetário ainda não validados; desconhecido não é zero. Identidade Conectta aprovada permanece intacta. Word/Excel consolidados e três alternativas visuais pendentes.
