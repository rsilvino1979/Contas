# R2 — proposta técnica complementar (24/12/2026 20:21 BRT)
Adendo não substitutivo. Preservar AUD-078, DEC-001–017 e GOV-PCF-012; regressão integral ainda pendente. Não autoriza construção.
## Evidência e limites
package.json, blob 43eeb8289c95732da8bc522a61011891742b1b92, declara React, Firebase, Firestore e Express; isso não comprova implantação nem viabilidade da integração Lovable. Configuração efetiva e região desconhecidas. Não publicar detalhes de segurança do legado. P0 deve inventariar dependências e controles em ambiente isolado; não reutilizar automaticamente autorização do legado.
## Contrato candidato
- Identidade separada de associação ao grupo; autorização server-side por grupo e papel em cada operação, revogação inclusive histórico; testes negativos com dois grupos sintéticos. Administração transferível sem alterar titularidade da assinatura.
- Motor financeiro: centavos inteiros, identificadores idempotentes, operações atômicas para transferências e liquidação, histórico de correções, competência separada de pagamento, projeção sem alterar realizado. VA/VR segregado; lista de compras excluída. Testes: 10000 centavos em três parcelas = 3333+3333+3334; transferência de 5000 não altera consolidado; repetição não duplica.
- Migração: inventário somente leitura, mapa de campos e estados, exportação autorizada, importação de amostra sintética, reconciliação por grupo/conta/mês/status, quarentena de registros inválidos, reexecução idempotente. Legado preservado; corte e rollback somente após aprovação.
- Recuperação: proposta RPO 24h/RTO 8h para piloto, backup diário com retenção 7 dias, restauração isolada e conferência de totais e contagens; não prometer SLA antes de teste. Separar configuração, índices e políticas de acesso do backup de dados.
## OPEX incremental — referência, não orçamento aprovado
Fonte consultada 24/12: https://firebase.google.com/docs/firestore/pricing e https://cloud.google.com/firestore/pricing e https://firebase.google.com/docs/firestore/backups . Referência Standard us-central1, não região confirmada: USD 0,03/100 mil leituras, 0,09/100 mil gravações, 0,01/100 mil exclusões; backup USD 0,000041096/GiB-hora; restauração USD 0,20/GiB. Câmbio hipotético 5,50 BRL/USD. Simulação conservadora sem descontar franquia, 30 dias, sete cópias de tamanho constante, 720h/mês:
| Cenário | Leituras/mês | Gravações/mês | Exclusões/mês | GiB por cópia | BRL operações + backup |
|---|---:|---:|---:|---:|---:|
| Piloto | 100000 | 20000 | 1000 | 0,1 | 0,38 |
| Inicial | 1000000 | 200000 | 10000 | 1 | 3,78 |
| Crescimento | 10000000 | 2000000 | 100000 | 10 | 37,84 |
Fórmula = 5,50*(leituras/100000*0,03 + gravações/100000*0,09 + exclusões/100000*0,01 + GiB*7*720*0,000041096). Valores parciais; armazenamento ativo, rede, autenticação, hosting, tributos, região e assinatura não incluídos, desconhecidos, não zero. Backup gerenciado exige Blaze. Franquia diária não deve ser deduzida de agregado mensal sem perfil diário. Restauração é custo eventual separado. Não somar duas arquiteturas alternativas como se ambas fossem obrigatórias.
## Gates
Antes de iniciar: reconciliar baseline, escolher arquitetura candidata e teto financeiro, autorização expressa. Durante construção: testes de isolamento, idempotência, migração e recuperação conforme GOV-PCF-012; antes de produção, evidências aprovadas. Aprovar uma de três alternativas Conectta antes de implementação visual. Nenhuma alteração em código, Firebase ou Lovable.
