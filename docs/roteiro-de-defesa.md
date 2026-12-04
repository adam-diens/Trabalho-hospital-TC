# Roteiro para apresentação técnica

Duração sugerida: 8 a 10 minutos. Abra a aplicação local e deixe a documentação Swagger pronta em outra aba (`/docs/api`). Não use dados reais de pacientes durante a demonstração.

## 1. Problema e fluxo do usuário — 1 minuto

Apresente a pesquisa de experiência do paciente da FHDOD. Demonstre a entrada do paciente, a escolha do setor e a pesquisa publicada; explique que o aviso de privacidade e a configuração da coleta vêm da equipe gestora.

## 2. Organização do código — 1 minuto

Mostre a árvore do projeto:

- `frontend/`: HTML, CSS e módulos JavaScript do navegador.
- `backend/app.cjs`: adaptador HTTP e coordenação das requisições.
- `backend/routes.cjs` e `backend/validation.cjs`: contratos, permissões e formatos aceitos.
- `backend/services/`: políticas e regras de negócio independentes do transporte.
- `backend/repositories/`: integração com Supabase Auth e chamadas RPC.
- `supabase/migrations/`: esquema, restrições, funções e políticas do PostgreSQL.
- `tests/`: testes de API, navegador e banco.

Explique um percurso concreto: o navegador consulta o formulário; o backend valida a entrada; o repositório chama uma função RPC; o PostgreSQL aplica as regras e grava a resposta em transação.

## 3. Modelo relacional e privacidade — 2 minutos

Apresente as relações centrais, chaves estrangeiras compostas e controles que impedem associações inconsistentes. Explique que a aplicação não envia identificadores de origem confiáveis: o servidor calcula o HMAC. O contato telefônico exige consentimento e fica restrito aos perfis autorizados. Use o diagrama e os detalhes de [modelo de dados e requisitos](modelo-de-dados-e-requisitos.md).

## 4. API ao vivo no Swagger — 2 minutos

1. Abra `http://127.0.0.1:5173/docs/api` (ou `/docs/api` no ambiente publicado).
2. Mostre que o Swagger UI lê a especificação OpenAPI servida por `/api/openapi.json`.
3. Expanda `GET /api/v2/setores` e use **Try it out** e **Execute** para mostrar uma consulta pública somente de leitura.
4. Expanda `GET /api/v2/setores/{slug}/formulario`; explique os parâmetros e a resposta publicada. Execute somente se houver um slug ativo no ambiente.
5. Mostre uma rota administrativa protegida e os perfis exigidos. Não envie credenciais ou dados pessoais pela interface durante a defesa.

A especificação completa também está disponível em `http://127.0.0.1:5173/api/openapi.json`. O Swagger exercita a API real; as operações autenticadas exigem uma sessão válida e as rotas de escrita podem alterar dados.

## 5. Verificações e limites — 1 minuto

Destaque os testes da API, os fluxos automatizados no navegador e a integração SQL em PostgreSQL descartável. Explique o que depende de ambiente externo, como Supabase, SMTP e configuração de produção. Para executar os comandos e preparar a base, siga o [README](../README.md).

## 6. Kanban e fechamento — 1 minuto

Abra o [quadro Kanban versionado](../Quadro-Kanban-FHDOD.pdf) e mostre como as tarefas foram organizadas. Finalize retomando o fluxo completo: pesquisa → validação → persistência segura → indicadores para gestão.
