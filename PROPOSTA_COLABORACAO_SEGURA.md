# Proposta Técnica e Funcional: Convite e Colaboração Segura (Multi-Tenant)
## Sistema: Casal Finanças

Este documento descreve a especificação funcional e o prompt de engenharia para a implementação da funcionalidade de **Convite e Colaboração Segura** no ecossistema **Casal Finanças**. A solução garante segregação absoluta de dados, UX fluida para os usuários e controle administrativo total pelo assinante principal.

---

### 1. Visão Geral da Funcionalidade
A funcionalidade de colaboração permite que o usuário principal (assinante/proprietário do ambiente) convide ou cadastre **mais uma pessoa (parceiro/colaborador)** para planejar e visualizar as finanças de forma unificada no mesmo ecossistema. 

Para que a experiência seja segura e fluida, o sistema adota uma arquitetura baseada em **Workspaces Compartilhados**.

---

### 2. Arquitetura de Segregação e Dados (Firestore)
Para garantir isolamento absoluto entre diferentes casais (multi-tenant) e evitar vazamento de dados de forma nativa e extremamente segura, a modelagem no Firestore é estruturada em torno de um documento central chamado `workspace`:

#### A. Coleção `/workspaces/{workspaceId}`
Cada casal ou usuário individual é associado a um workspace exclusivo. O ID do workspace é gerado no momento em que o usuário principal se cadastra/assina o sistema.
```json
{
  "id": "workspace_8f2a1b9c",
  "ownerUid": "uid_usuario_principal_assinante",
  "ownerEmail": "renato.silvino10@gmail.com",
  "partnerEmail": "talita.nantes@gmail.com", // E-mail da segunda pessoa convidada
  "partnerUid": "uid_parceiro_apos_cadastro",   // Preenchido automaticamente após o login da segunda pessoa
  "status": "active", // 'active' | 'pending'
  "createdAt": "Timestamp"
}
```

#### B. Coleção `/users/{uid}`
Cada perfil de usuário possui uma referência ao seu workspace correspondente:
```json
{
  "uid": "uid_do_usuario",
  "name": "Renato Silvino",
  "email": "renato.silvino10@gmail.com",
  "workspaceId": "workspace_8f2a1b9c", // ID do workspace ativo
  "role": "owner", // 'owner' (assinante) ou 'partner' (parceiro colaborativo)
  "createdAt": "Timestamp"
}
```

#### C. Lançamentos, Categorias e Metas vinculados ao `workspaceId`
Em vez de vincular transações, orçamentos e limites ao `userId` individual, todos os dados de planejamento financeiro são associados diretamente ao campo `workspaceId`:
- `/transactions/{transactionId}` -> contém `workspaceId`
- `/categories/{categoryId}` -> contém `workspaceId`
- `/goals/{goalId}` -> contém `workspaceId`

---

### 3. Jornada de Uso Fluida e Sem Atrito (UX/CX)

#### Passo 1: O Convite (Feito pelo Assinante)
1. O proprietário acessa a aba **"Configurações > Colaboradores"**.
2. O sistema exibe um estado limpo e elegante: *"Compartilhe suas finanças a dois. Cadastre seu parceiro."*
3. O proprietário insere o e-mail do parceiro e clica em **"Enviar Convite"**.
4. No banco de dados, o campo `partnerEmail` do workspace é definido com o e-mail informado e o `partnerUid` permanece como `null`.

#### Passo 2: O Vínculo Automático (Feito pelo Convidado)
1. O parceiro acessa a aplicação e se autentica (via Google Auth ou E-mail/Senha).
2. No momento do login, o sistema verifica se o e-mail do novo usuário consta em algum documento da coleção `/workspaces` no campo `partnerEmail`.
3. Se um convite pendente for encontrado, o sistema exibe uma tela de boas-vindas acolhedora:
   > *"Olá, [Nome]! Você foi convidado por [Nome do Proprietário] para planejar as finanças do casal juntos. Deseja ingressar no ambiente compartilhado agora?"*
4. Ao aceitar, o sistema realiza o vínculo imediato:
   - Grava o UID do novo usuário no campo `partnerUid` do workspace correspondente.
   - Atualiza o perfil do parceiro na coleção `/users` com `workspaceId` correspondente e `role: "partner"`.
5. Pronto! O parceiro é redirecionado ao dashboard financeiro compartilhado em tempo real.

#### Passo 3: Exclusão e Re-cadastro (Controle Total do Proprietário)
1. A qualquer momento, o proprietário (assinante principal) pode clicar no botão de perigo de cor vermelho terra cota: **"Remover Acesso"**.
2. Ao acionar essa ação, o sistema desvincula o parceiro de forma atômica e segura:
   - Limpa os campos `partnerEmail` e `partnerUid` do documento do workspace.
   - Atualiza o documento de perfil do parceiro em `/users` definindo `workspaceId: null` ou associando-o a um workspace individual.
3. Devido às regras de segurança do Firestore (Firestore Rules), **o acesso do parceiro às transações e dados do workspace é revogado de forma instantânea em nível de servidor**, impedindo-o de realizar leituras ou gravações adicionais.
4. O proprietário fica livre para cadastrar outro e-mail e realizar novos convites imediatamente.

---

### 4. Regras de Segurança Multi-Tenant (Firestore Rules)
As regras garantem que nenhum usuário, mesmo autenticado, possa ler ou gravar transações pertencentes a outro workspace. O Firebase valida a autorização consultando diretamente o documento do workspace:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Regra de segurança para a coleção de Workspaces
    match /workspaces/{workspaceId} {
      allow read: if request.auth != null && (
        resource.data.ownerUid == request.auth.uid || 
        resource.data.partnerUid == request.auth.uid
      );
      allow create: if request.auth != null;
      // Apenas o proprietário principal (owner) pode atualizar o e-mail de convite ou revogar o parceiro
      allow update: if request.auth != null && resource.data.ownerUid == request.auth.uid;
      allow delete: if false; // Evita deleção acidental do ambiente master
    }

    // Regra para dados financeiros de transações, limites e metas
    match /transactions/{transactionId} {
      allow read, write: if request.auth != null && (
        get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.ownerUid == request.auth.uid ||
        get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.partnerUid == request.auth.uid
      );
    }

    match /categories/{categoryId} {
      allow read, write: if request.auth != null && (
        get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.ownerUid == request.auth.uid ||
        get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.partnerUid == request.auth.uid
      );
    }

    match /goals/{goalId} {
      allow read, write: if request.auth != null && (
        get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.ownerUid == request.auth.uid ||
        get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.partnerUid == request.auth.uid
      );
    }
  }
}
```

---

### 5. PROMPT DE ENGENHARIA PARA IMPLEMENTAÇÃO COMPLETA
Abaixo está o prompt que você pode copiar e utilizar para direcionar uma IA a desenvolver essa funcionalidade completa na sua aplicação.

```text
Você é um Arquiteto de Software e Desenvolvedor Full-Stack especialista em Firebase (Firestore, Auth e Security Rules) e React com Tailwind CSS.

Sua missão é projetar e implementar de forma robusta e sem mocks a funcionalidade de "Convite & Colaboração Segura" no sistema Casal Finanças. Siga rigorosamente as diretrizes abaixo:

1. MODELAGEM DE DADOS DO WORKSPACE (FIRESTORE)
- Crie uma coleção central chamada "workspaces". Cada casal compartilha o mesmo "workspaceId".
- O documento do workspace possui a seguinte estrutura:
  * "id": string (ID do workspace)
  * "ownerUid": string (UID do proprietário que assina o sistema)
  * "ownerEmail": string (E-mail do proprietário assinante)
  * "partnerEmail": string (E-mail da pessoa convidada)
  * "partnerUid": string (UID do parceiro, inicialmente null até que ele faça login)
  * "status": 'active' | 'pending'
  * "createdAt": Timestamp
- Na coleção "users/{uid}", cada usuário cadastrado possui o campo "workspaceId" que aponta para o workspace compartilhado. Se um usuário não estiver em um workspace compartilhado, ele é associado a um ID de workspace próprio individual.
- Todas as transações, categorias e metas cadastradas no banco de dados devem possuir a propriedade "workspaceId" em vez de "userId" individual.

2. REGRAS DE SEGURANÇA MULTI-TENANT (FIRESTORE.RULES)
Configure as regras do Firestore de forma a barrar qualquer acesso cruzado de dados entre diferentes workspaces:
- Coleção "workspaces/{workspaceId}": Permita leitura apenas se o UID do usuário autenticado corresponder a "ownerUid" ou "partnerUid". Permita atualização apenas ao usuário correspondente ao "ownerUid" (garantindo que somente o assinante principal faça alterações).
- Coleção "transactions/{id}", "categories/{id}", e "goals/{id}": Permita leitura e gravação se e somente se o usuário logado for o "ownerUid" ou o "partnerUid" do workspace referenciado no campo "workspaceId" do documento de dados. Utilize a instrução:
  "get(/databases/$(database)/documents/workspaces/$(resource.data.workspaceId)).data.ownerUid == request.auth.uid"

3. FRONTEND DE COLABORAÇÃO (CollaborationManagement.tsx)
Crie um componente de visual deslumbrante em React com Tailwind CSS, integrando-o à tela de Configurações:
- Se o campo "partnerEmail" do workspace atual estiver vazio:
  * Exiba um estado vazio amigável: "Trabalhe em casal! Compartilhe o controle financeiro com quem você ama de forma integrada."
  * Exiba um campo de entrada de texto moderno para inserir o e-mail do parceiro e um botão elegante "Enviar Convite".
  * Ao clicar no botão, chame uma função do Firestore para atualizar o workspace definindo o e-mail informado e status como 'pending'.
- Se houver um parceiro cadastrado ou pendente:
  * Mostre um card contendo o e-mail do parceiro, badge de status ("Aguardando Registro" se partnerUid for null, ou "Ativo" se partnerUid estiver preenchido).
  * Exiba um botão de ação "Excluir Acesso / Desvincular" na cor vermelho terra cota.
  * Restrinja a visibilidade do botão de remoção para que apenas o "ownerUid" possa vê-lo e clicá-lo.
  * Ao clicar em remover, desvincule o parceiro de forma atômica limpando "partnerEmail" e "partnerUid" do workspace, e mude o "workspaceId" no perfil do parceiro para desvincular seu acesso de forma instantânea.

4. FLUXO DE LOGIN E ONBOARDING FLUIDO DO CONVIDADO
No fluxo de carregamento de autenticação do usuário na aplicação principal (App.tsx):
- Assim que um usuário se autenticar, verifique na coleção "workspaces" se existe algum documento onde o "partnerEmail" corresponde ao e-mail recém-logado.
- Caso seja localizado um workspace de convite onde o "partnerUid" seja nulo ou diferente de seu UID atual:
  * Exiba um modal informativo e polido na tela dando as boas-vindas e notificando que ele possui um convite ativo.
  * Se o usuário aceitar, atualize o "partnerUid" com o UID dele no workspace correspondente e grave o "workspaceId" no seu perfil de usuário.
- Se não houver convite pendente, crie um novo workspace individual de fallback para o usuário, garantindo que ele sempre tenha um ambiente seguro de trabalho.
```

---

*Documento gerado para fins de escalabilidade técnica, governança de acesso e comercialização automatizada SaaS.*
