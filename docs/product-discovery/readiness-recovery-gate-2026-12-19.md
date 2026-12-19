# R2 — Gate de recuperação e migração (proposta PO)
19/12/2026 00h20 BRT. Adendo não substitui V1.8/AUD-078, DEC-001–017 ou GOV-PCF-012. Sem alteração operacional.

Dependências: [gate P1](https://github.com/rsilvino1979/Contas/blob/6fa128c36e9a8cf9d9cfbfb88845d9a0eef787ba/docs/product-discovery/readiness-security-gate-2026-12-18.md#L6-L15), blob conferido 1bef7d34c845466d1cc3a31c97401dae933beeb2. [Atomicidade](https://github.com/rsilvino1979/Contas/blob/f8ad3bd5f0f580b3a099cb86c6d5e124201fb435/docs/product-discovery/readiness-atomicity-acceptance-2026-12-18.md).

Fontes consultadas 19/12/2026: https://firebase.google.com/docs/firestore/backups e https://firebase.google.com/docs/firestore/disaster-recovery . Backup restaura em novo banco; IAM deve ser verificado e TTL reaplicado se utilizado. PITR até sete dias não equivale a SLA de recuperação da aplicação. Backup na mesma localização não é proteção independente contra perda regional.

| ID proposto | Teste futuro | Aceite |
|---|---|---|
| QA-MIG-002a | Inventário e ensaio com dados sintéticos | Mapeamento origem/destino, IDs estáveis, contagens e totais por grupo/mês/natureza; divergências explicitadas |
| QA-MIG-002b | Interrupção e repetição | Sem duplicidade, checkpoint verificável, origem intacta |
| QA-REC-001 | Restaurar cópia em destino isolado | Nenhum tráfego real; verificar IAM, Rules, índices, TTL quando aplicável e autorização de servidor antes de liberar |
| QA-REC-002 | Reconciliar restauração | Totais em centavos, parcelas, recorrências, pagamentos e VA/VR separados; zero divergência inexplicada; repetir testes de revogação |
| QA-REC-003 | Simular corte e retorno | Suspender escritas, registrar ponto de corte, reconciliar alterações posteriores, liberar somente após aceite; preservar origem até validação; retorno sem perder escritas posteriores |
| QA-REC-004 | Medir recuperação | Registrar perda efetiva de dados e duração ponta a ponta; comparar com metas aprovadas; sem alegar SLA antes de ensaio |

Proposta para aprovação única: backup diário, retenção de quatro cópias diárias, PITR se disponível e economicamente aprovado; RPO alvo 24h por backup, RTO alvo 8h para recuperação integral no piloto (hipóteses, não garantias). Se PITR habilitado, medir recuperação seletiva separadamente. OPEX inclui armazenamento médio retido, restauração eventual, banco temporário, leituras e tráfego; valores adicionais desconhecidos, não zero. P0 inventaria origem e destino; P1/P2 constroem controles; ensaio de recuperação e reconciliação antes de publicação, não antes de iniciar construção. Não executar restauração destrutiva. Lista de compras excluída; alimentação e VA/VR preservados; faturas M1. Busca na biblioteca e diretório local não recuperou baseline integral nem Word/Excel; não certificar regressão ou consolidação. Nenhum crédito Lovable.