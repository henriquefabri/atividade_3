# Atividade 3 - TIW | Nome em Dados

Aplicação para consultar a popularidade dos nomes brasileiros por década, usando a API de Nomes do IBGE (Censo 2010).

## Executar
```bash
npm install
npm run dev
```
Para verificar os tipos e gerar a versão de produção: `npm run build`.

## Funcionalidades
- Busca controlada e comparação de até três nomes.
- Gráfico com divs e Tailwind, escala compartilhada e tabela de frequências.
- Ranking filtrado por década e sexo.
- Favoritos persistidos no localStorage.
- Estados de carregamento, erro, nova tentativa e resultado vazio.

## Tema visual
Azul escuro, verde petróleo e fundo cinza claro, com fonte sem serifa e cartões responsivos. As séries usam verde, índigo e âmbar.

## Organização
- src/types.ts: tipos das respostas JSON.
- src/hooks: hooks genéricos de consulta e armazenamento.
- src/App.tsx: interface e gráfico.
- src/style.css: estilos Tailwind.

## API
- https://servicodados.ibge.gov.br/api/v2/censos/nomes/ana
- https://servicodados.ibge.gov.br/api/v2/censos/nomes/ana%7Cjoao
- https://servicodados.ibge.gov.br/api/v2/censos/nomes/ranking?decada=1990&sexo=F

A consulta depende de internet. Dados omitidos pelo IBGE são apresentados como sem dados.

## Captura de tela
![Interface do aplicativo](docs/interface.png)
