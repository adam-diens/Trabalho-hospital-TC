import { request } from './api.js';
import { $, brand, date, empty, face, h, icon, metricMax, metricName, notice, number } from './ui.js';

export async function mountWall(root, ctx) {
  let timer,
    seq = 0;
  root.innerHTML = `<main class="wall" id="main-content" tabindex="-1"><header class="wall-header"><div id="wall-brand"></div><div class="wall-meta"><p class="eyebrow">A voz de quem recebe cuidado</p><span id="wall-updated">Buscando indicadores...</span><button class="menu-toggle" type="button" data-public-menu aria-label="Abrir menu" aria-expanded="false" aria-controls="wall-navigation">${icon('menu')}</button><nav class="public-nav" id="wall-navigation" aria-label="Navegação principal"><a class="text-button" href="#pesquisa">Voltar à pesquisa</a><a class="text-button" href="#contato">Contato</a><a class="text-button" href="#sobre">Sobre nós</a></nav></div></header><div id="wall-demo" class="wall-demo" hidden>DEMONSTRAÇÃO · Indicadores fictícios para visualização. Não representam resultados do hospital.</div><div id="wall-results"><p class="loading">Carregando indicadores públicos...</p></div><footer class="wall-thanks"><h2>Sua voz faz parte do nosso cuidado.</h2><p>Obrigado por compartilhar sua experiência com a FHDOD.</p><small class="muted">Painel público · Somente resultados agregados · Sem identificação individual</small></footer></main>`;
  $('#wall-brand', root).innerHTML = brand('Pesquisa de satisfação');

  function render(snapshot) {
    const area = $('#wall-results', root);
    const rows = snapshot.metricas || [];
    $('#wall-demo', root).hidden = snapshot.demo !== true;
    if (!rows.length) {
      area.innerHTML = `<section class="panel">${empty('Ainda não há grupos de respostas publicados por setor. Cada escala aparece quando atinge o mínimo de respostas para proteger a privacidade.')}</section>`;
      $('#wall-updated', root).textContent = 'Aguardando respostas agregadas por setor';
      return;
    }
    const sectors = new Map();
    for (const row of rows) {
      const key = row.setor_id || 'hospital';
      if (!sectors.has(key)) sectors.set(key, { name: row.setor || 'Todo o hospital', rows: [] });
      sectors.get(key).rows.push(row);
    }
    const published = rows.map((row) => row.publicado_em).filter(Boolean).sort().at(-1);
    $('#wall-updated', root).textContent = published
      ? 'Atualizado em ' + date(published, true)
      : 'Indicadores agregados';
    area.innerHTML = `<section class="wall-overview"><h1>Experiência dos pacientes por setor</h1><p>Últimos ${h(number(snapshot.periodo_dias || 30, 0))} dias · Escalas apresentadas separadamente</p></section><div class="wall-sector-grid">${[...sectors.values()].map(({ name, rows: metrics }) => `<article class="wall-sector-card"><header><h2>${h(name)}</h2><span>${metrics.length} ${metrics.length === 1 ? 'escala' : 'escalas'}</span></header>${metrics.map((row) => {
      const max = metricMax(row.metrica);
      const score = Number(row.media);
      const shownScore = row.metrica === 'rostos_5' ? score * 2 : score;
      const faceScore = Math.max(1, Math.min(5, Math.round((score / max) * 5)));
      return `<section class="wall-sector-metric"><div class="wall-sector-label">${h(metricName(row.metrica))}</div><div class="wall-sector-score"><strong>${h(number(shownScore))}<small> / 10</small></strong>${row.metrica === 'rostos_5' ? `<span class="wall-face">${face(faceScore)}</span>` : ''}</div><div class="wall-sector-stats"><span><b>${h(number(row.n, 0))}</b> respostas</span><span><b>${row.satisfacao == null ? '—' : h(number(row.satisfacao)) + '%'}</b> satisfação</span></div><small class="muted">${row.inicio && row.fim ? `${h(date(row.inicio))} a ${h(date(row.fim))}` : 'Período publicado'}</small></section>`;
    }).join('')}</article>`).join('')}</div>`;
  }

  async function load() {
    const version = ++seq;
    try {
      const data = await request('/tv', { signal: ctx.signal });
      if (!ctx.alive() || version !== seq) return;
      render(data || { metricas: [] });
    } catch (error) {
      if (ctx.alive() && error.name !== 'AbortError') {
        $('#wall-results', root).innerHTML = notice(error.message, true);
        $('#wall-updated', root).textContent = 'Indicadores temporariamente indisponíveis';
      }
    }
  }
  await load();
  if (ctx.alive()) timer = setInterval(load, 60000);
  ctx.cleanup(() => clearInterval(timer));
}
