const demoSectors = [
  { id: 'demo-pa', setor: 'Pronto Atendimento', n: 42, media: 4.1, satisfacao: 90.5 },
  { id: 'demo-int', setor: 'Internação', n: 32, media: 4.4, satisfacao: 93.8 },
  { id: 'demo-enfermagem', setor: 'Enfermagem', n: 58, media: 4.6, satisfacao: 96.6 },
  { id: 'demo-lab', setor: 'Laboratório', n: 23, media: 4.3, satisfacao: 91.3 },
  { id: 'demo-rx', setor: 'Raio-X', n: 18, media: 4.2, satisfacao: 88.9 },
  { id: 'demo-refeitorio', setor: 'Refeitório', n: 21, media: 4, satisfacao: 85.7 },
];

function demoTvSnapshot(now = new Date()) {
  const fim = now.toISOString().slice(0, 10);
  const start = new Date(now);
  start.setUTCDate(start.getUTCDate() - 29);
  return {
    demo: true,
    periodo_dias: 30,
    metricas: demoSectors.map((sector) => ({
      setor_id: sector.id,
      setor: sector.setor,
      metrica: 'rostos_5',
      n: sector.n,
      media: sector.media,
      satisfacao: sector.satisfacao,
      publicado_em: now.toISOString(),
      inicio: start.toISOString().slice(0, 10),
      fim,
    })),
  };
}

module.exports = { demoTvSnapshot };
