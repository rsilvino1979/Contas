# R2 — Gate de isolamento P1 (proposta PO)
18/12/2026 22h22 BRT. Adendo não substitui V1.8/AUD-078, DEC-001–017 ou GOV-PCF-012.

Base: [contrato de atomicidade, commit f8ad3bd](https://github.com/rsilvino1979/Contas/blob/f8ad3bd5f0f580b3a099cb86c6d5e124201fb435/docs/product-discovery/readiness-atomicity-acceptance-2026-12-18.md#L6-L9), blob verificado 4f66212c91408e381265960f28ba4a70f5faea16. Fonte oficial consultada 18/12/2026: https://firebase.google.com/docs/firestore/security/rules-conditions e https://firebase.google.com/docs/firestore/security/rules-structure . SDK servidor ignora Rules; regras não filtram consultas e não se propagam automaticamente a subcoleções.

| Teste proposto | Ação | Aceite |
|---|---|---|
| QA-SEC-002a | Usuário A tenta ler, listar, editar ou excluir documento de grupo B por cliente e endpoint servidor | Negado; nenhuma informação financeira retornada ou alterada |
| QA-SEC-002b | Participante tenta alterar papel, categorias administrativas ou vínculo de terceiro | Negado; somente administrador ativo pode executar ações administrativas |
| QA-SEC-002c | Conta de serviço tenta operação fora de sua função | Negado por IAM mínimo; inventário de permissões registrado |
| QA-SEC-002d | Usuário revogado tenta consultar histórico, subcoleção, exportação e endpoint com token ainda válido | Negado no servidor; histórico preservado para membros ativos; cache local limpo ao detectar revogação |
| QA-SEC-002e | Consulta sem restrição de grupo ou com grupo adulterado | Negada; consultas legítimas restritas ao grupo autorizado funcionam |
| QA-SEC-002f | Administrador transfere administração e tenta usar privilégio antigo | Transferência atômica, novo administrador ativo, antigo sem privilégio administrativo; titularidade da assinatura inalterada |

P0: inventariar caminhos, endpoints, IAM e consultas existentes por commit/linhas sem copiar segredos. P1: autorização deny-by-default, vínculo ativo verificado no servidor e nas Rules quando houver acesso direto; testar em emulador com dados sintéticos, incluindo subcoleções. P2: aplicar contrato atômico de baixa. Evidência de saída P1: matriz de testes positivos/negativos, commit, resultado e logs anonimizados. Não exigir execução antes de autorizar início; impedir publicação com falha de isolamento. Custos de leituras de vínculo e retries devem entrar no dimensionamento, ainda desconhecidos. Sem alteração de código, Firebase ou Lovable. Lista de compras excluída, alimentação e VA/VR preservados, faturas M1. Nenhuma nova decisão de produto. AUD-078 e Word/Excel não recuperados na busca local e biblioteca desta rodada; não certificar consolidação nem homologação.
