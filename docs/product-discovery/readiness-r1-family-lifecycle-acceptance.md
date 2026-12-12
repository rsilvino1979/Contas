# R1 — complemento de jornadas e aceite familiar
12/12/2026 05h22 BRT. Proposta PO, não homologada. Aditivo a R1–R3 e ao adendo de governança (blob b0873541d6aa05c0071c2b8b99d4097be9e9291b). Preserva DEC-001–017 e GOV-PCF-012; não substitui baseline V1.8/AUD-078 ainda não localizada.

## Matriz incremental de aceite
| ID | Jornada | Dependência | Aceite verificável |
|---|---|---|---|
| FL-01 | Criar grupo, convidar, aceitar | identidade e associação | convite expirado/reutilizado rejeitado; usuário não membro não lê dados |
| FL-02 | Lançar despesa com responsável | associação ativa, catálogo | responsável é membro com acesso; externo rejeitado; pagador e assinante não confundidos |
| FL-03 | Transferir administração | FL-01 | transação atômica; nunca sem administrador; assinatura não muda; trilha registrada |
| FL-04 | Saída e recomposição familiar | FL-01, FL-03 | mesmo login cria novo grupo; acesso ao antigo revogado inclusive histórico, consultas diretas e exportações futuras; dados antigos preservados para membros autorizados |
| FL-05 | Categorias padrão | FL-01 | administrador personaliza; participante não altera; desativação preserva referências históricas |
| FL-06 | Alimentação e VA/VR | motor financeiro | manter escopo aprovado; lista de compras ausente; não tratar benefício restrito como saldo livre sem regra aprovada |
| FL-07 | Responsável desligado | FL-02, FL-04 | proposta: preservar referência histórica; pendências futuras exigem reatribuição por membro autorizado; impedir novos lançamentos atribuídos a desligado |

## Gates de aprovação única
G1: resolver conflito DEC-015/017 sobre fatura simplificada com texto original reconciliado. G2: delimitar rateio DEC-018 sem antecipar motor de divisão; responsabilidade individual não implica rateio. G3: aprovar tratamento FL-07 e política de saída do assinante (sem transferência automática de cobrança). G4: recuperar baseline e verificar não regressão antes de declarar escopo fechado. Proposta de fase: FL-01–06 como critérios de fundação MVP sujeitos à reconciliação; FL-07 como decisão de regra, não novo módulo. Cobrança comercial não antecipada. Não exigir homologação funcional para iniciar; testes são gates de entrega dos pacotes. Layout: três alternativas com identidade Conectta aprovada, seleção antes da implementação visual; INPI e vetor pendentes, não impeditivos de arquitetura.

## Limites
Nenhuma implementação, Firebase, Lovable ou crédito. Consulta ao diretório via fetch_file falhou UNKNOWN/Action failed; leitura direta do adendo funcionou. Word/Excel, OPEX e reconciliação ainda pendentes. NO-GO temporário para construção, sem autorização expressa.