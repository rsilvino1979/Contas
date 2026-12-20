# R3 — reconciliação de localização e gates
20/12/2026 14:23 BRT. Adendo, não substitui documentos anteriores.

Evidência direta: docs/README.md (blob aeb6241b7d526ccc8fdc3a8e128da773cb4b0a69, linhas 5–16) contém DEC-001 a DEC-011; docs/08-decisions/INDEX.md (c404896715d0018f1a0f7eff41a9421529e17dba) confirma localização; docs/09-development/functional-quality-gate.md (1f2ce0c4fc4d81e1030f8333a1ad4441059839f6) contém GOV-PCF-012. Todos conferidos contra inventário de 15/12. Localização não equivale a regressão integral. Busca de issues AUD-078 vazia; baseline ainda não recuperada. Tentativa de leitura em lote dos 35 arquivos excedeu limite de chamadas; leitura seletiva funcionou.

## Rastreabilidade proposta
| Decisão | Controle de aceite |
|---|---|
| 001 | Sem lista de compras; alimentação e benefícios preservados |
| 002 | Benchmark somente para lacuna material |
| 003 | Fluxos simples, ícones acessíveis |
| 004 | Separar dinheiro, benefícios, transferências e compromissos |
| 005 | Preservar histórico e estados previsto/confirmado/pago |
| 006–008 | PO documenta fontes e prompts derivados |
| 009–011 | Pacotes incrementais, preservar original, documentação sem redundância |
| GOV-PCF-012 | Casos positivos, negativos, limites, regressão e evidências por pacote |

## Gates
P0 inventário isolado somente após autorização; P1–P3 dependem de baseline reconciliada e arquitetura viável. P4 depende da escolha visual. Produção depende de testes integrados e recuperação. Cartões simplificados M1; rateio fora do MVP; não reabrir decisões. Faixas históricas de créditos não somáveis; recalibrar após inventário. Nenhuma homologação antecipada. NO-GO de construção; nenhum crédito consumido.

Consulta pública 20/12: https://docs.lovable.dev/introduction/faq e https://docs.lovable.dev/introduction/support-policy divergem sobre importação de código; https://lovable.dev/free-import esclarece que ZIP não transfere senhas/sessões e exige exportações separadas. Não presumir migração automática ou custo zero. Nenhuma alteração de código ou ambiente.