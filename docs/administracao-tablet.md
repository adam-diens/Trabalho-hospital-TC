# Configurar tablet, QR Codes e TV

## QR Codes e tablet

1. Entre com uma conta autorizada e abra **QR Codes**.
2. Selecione o código de celular ou tablet do setor. Copie o link, baixe o SVG ou imprima.
3. Confira o endereço antes de distribuir: ele usa a URL pública da hospedagem ou `PUBLIC_ORIGIN`.
4. No tablet, abra o link com `?setor=pa&modo=tablet`, substituindo `pa` pelo identificador do setor.

Tablet inicia na pesquisa rápida e celular na completa; o participante pode trocar. Ambas usam as perguntas e escalas publicadas. Após o agradecimento, o tablet reinicia em oito segundos, com opção de pausar o reinício. Não mantenha conta da equipe aberta no dispositivo público.

## TV Wall

Se o banco ja estiver instalado, aplique a migration pendente `supabase/migrations/202612030001_tv_por_setor.sql` no SQL Editor do Supabase antes de publicar os indicadores. Em uma instalacao limpa, `npm.cmd run db:bundle` ja inclui a migration.

Abra **TV Wall** no navegador da tela. A página consulta o resultado publicado a cada minuto. Para publicar automaticamente, mantenha o worker em execução:

```powershell
npm.cmd run jobs
```

O worker tenta publicar ao iniciar e a cada 15 minutos. A publicacao considera os ultimos 30 dias e divide cada escala por setor. Um grupo so aparece com pelo menos cinco respostas; depois da primeira publicacao, sao necessarias cinco novas respostas na mesma combinacao de setor e escala, com intervalo minimo de 15 minutos. Publicacoes com mais de 24 horas deixam de aparecer.

Para tentar uma publicação manual:

```powershell
npm.cmd run jobs:once -- tv
```

`{"tv":0}` significa que nenhum grupo novo foi publicado; valores maiores indicam quantos grupos por setor e escala foram publicados. A TV nao exibe comentarios, contatos ou avaliacoes individuais. Em ambiente local sem publicacoes, aparecem dados ficticios identificados como demonstracao; esses dados nao sao gravados no banco e nunca aparecem em producao. Na hospedagem, o servico de worker substitui o terminal local.

## Quando não aparece nada

- **Pesquisa indisponível:** confira aviso e habilitação da coleta em **Cadastro → Configurações** e o questionário publicado do setor.
- **TV vazia:** confira quantidade por escala, janela de publicação e execução do worker.
- **QR abre endereço errado:** ajuste a origem no serviço web e gere os códigos novamente; códigos já impressos não mudam.

Consulte [hospedagem](seguranca-e-nuvem.md) e [perguntas por setor](perguntas-por-setor.md).
