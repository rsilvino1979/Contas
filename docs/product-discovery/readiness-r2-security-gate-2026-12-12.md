# R2 — complemento de segurança e critérios de aceite
12/12/2026, 19h19 BRT. Evidência estática, não homologação. Complemento aditivo; DEC-001–017 e GOV-PCF-012 preservados.

## Evidência e impacto
Releitura de firestore.rules no commit f42ddd70570f886e677de9913a2b6f9745a03c93 concluída com sucesso. A política legada não comprova isolamento multi-família nem revogação de acesso por vínculo. Referências por linha mantidas na devolutiva privada; não reproduzir identificadores pessoais ou detalhes exploráveis neste documento. Não reutilizar a política legada como autorização do MVP comercial.

## Gate de construção (proposta)
P0 deve modelar identidade separada de associação ao grupo, administrador e participante, e assinante separado da administração. Não impor unicidade global de grupo por identidade. Autorização por associação ativa, aplicada no backend, inclusive consultas históricas, exportações e projeções. Transferência de administração não transfere assinatura. Saída preserva dados do grupo e bloqueia acesso do ex-membro. Responsável financeiro deve ser membro com acesso; histórico preserva autoria sem reautorizar ex-membro. Não implementar rateio nem lista de compras; preservar alimentação e VA/VR.

## Matriz de testes a executar durante construção
| ID | Cenário | Resultado esperado |
|---|---|---|
| SEC-01 | Usuário A consulta grupo B sem vínculo | Negado, inclusive por ID direto |
| SEC-02 | Participante tenta gerir membros ou categorias | Negado no backend |
| SEC-03 | Administrador transfere administração | Novo administrador autorizado; assinatura inalterada |
| SEC-04 | Ex-membro usa sessão anterior ou exportação | Acesso revogado; cache limpo; histórico preservado no grupo |
| SEC-05 | Ex-membro cria novo grupo com mesmo login | Novo grupo isolado; nenhum acesso ao anterior |
| SEC-06 | Tentativa de atribuir despesa a externo | Rejeitada |
| SEC-07 | Operação concorrente com revogação | Autorização reavaliada no momento da gravação |
| SEC-08 | Migração de dados legados sem vínculo inequívoco | Quarentena, sem atribuição automática |

Antes de iniciar: aprovar modelo de autorização e arquitetura, reconciliar baseline e orçamento. Durante construção: implementar e executar testes acima com dados sintéticos. Antes de produção: comprovar isolamento, revogação, restauração e reconciliação. Não exigir homologação de software inexistente. Nenhuma alteração de código ou serviço; zero créditos Lovable.
