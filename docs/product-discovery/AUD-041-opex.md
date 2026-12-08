# AUD-041 — OPEX: limites oficiais e dimensionamento candidato

08/12/2026. Fonte oficial consultada: https://firebase.google.com/docs/firestore/pricing e https://firebase.google.com/docs/projects/billing/firebase-pricing-plans .

Firestore: uma base gratuita por projeto, 50.000 leituras/dia, 20.000 gravações/dia, 20.000 exclusões/dia, 1 GiB armazenado, 10 GiB/mês de saída. Backup gerenciado, restauração e PITR exigem faturamento. Não confundir cotas com custo total ou garantia de disponibilidade.

Hipótese de dimensionamento, não telemetria: 3 membros ativos, 4 sessões por membro/dia, 100 documentos lidos e 10 gravados por sessão: 1.200 leituras/dia (2,4% da cota) e 120 gravações/dia (0,6%). Com 100 famílias equivalentes: 120.000 leituras e 12.000 gravações/dia, excedendo cota de leitura em 70.000/dia. Não extrapolar custo em reais sem região, tarifa e câmbio. Consultas, índices e listeners podem aumentar consumo.

Proposta PO: MVP sem IA paga nem integração bancária obrigatória; recuperação de dados e isolamento obrigatórios. Medir leituras, gravações, armazenamento, tráfego e picos em homologação; decidir Spark/Blaze somente após validar recuperação e disponibilidade. Alertas de orçamento não são teto rígido. Separar domínio, hospedagem, backup, suporte e desenvolvimento. Nenhuma alteração de infraestrutura.
