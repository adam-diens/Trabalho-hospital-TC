# Organização do projeto

```text
frontend/             Interface web isolada
backend/
  app.cjs             Ponto de entrada compatível
  controllers/        Adaptadores HTTP
  routes.cjs          Contratos e permissões das rotas
  services/           Regras de negócio
  repositories/       Integrações de persistência e autenticação
supabase/             Migrations e operações SQL
scripts/              Geração e verificações
tests/                API, navegador e banco
```

O navegador chama a API no mesmo domínio; o frontend não acessa diretamente a chave operacional do Supabase. O backend aplica autenticação e autorização e encaminha operações de banco por funções RPC. O PostgreSQL preserva as regras transacionais e as políticas de acesso.

Para a descrição dos módulos existentes e o fluxo para alterar uma operação, consulte [arquitetura do backend](arquitetura-backend.md). A separação atual estabelece diretórios próprios para o frontend, serviços e repositórios; O controller HTTP coordena as operações de transporte; regras de negócio ficam em services e persistência em repositories.
