begin;

-- Preserve os snapshots hospitalares antigos; identifique os novos por setor.
alter table hospital.tv_publicacoes drop constraint tv_publicacoes_pkey;
alter table hospital.tv_publicacoes add column setor_id uuid references hospital.setores(id);
alter table hospital.tv_publicacoes add column publicacao_id uuid not null default gen_random_uuid();
alter table hospital.tv_publicacoes add primary key (publicacao_id);
create unique index tv_publicacoes_setor_metrica_idx
  on hospital.tv_publicacoes(setor_id,metrica) where setor_id is not null;

create or replace function public.ep_tv() returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object('periodo_dias',30,'metricas',coalesce((
    select jsonb_agg(jsonb_build_object(
      'setor_id',t.setor_id,'setor',s.nome,'metrica',t.metrica,'n',t.n,'media',t.media,
      'satisfacao',t.satisfacao,'publicado_em',t.publicado_em,'inicio',t.inicio,'fim',t.fim
    ) order by s.nome,t.metrica)
    from hospital.tv_publicacoes t
    join hospital.setores s on s.id=t.setor_id and s.ativo
    where t.setor_id is not null and t.publicado_em>now()-interval '1 day'
  ),'[]'));
$$;

create or replace function public.ep_publicar_tv() returns int
language plpgsql security definer set search_path='' as $$
declare g record; anterior hospital.tv_publicacoes; minimo int; n int:=0;
  hoje date:=(now() at time zone 'America/Sao_Paulo')::date;
begin
  perform pg_advisory_xact_lock(716025003);
  select minimo_grupo into minimo from hospital.configuracao where id;
  for g in
    select r.setor_id,s.nome setor,r.metrica,
      count(*) filter(where r.data_local>=hoje-29) quantidade,
      round(avg(r.nota) filter(where r.data_local>=hoje-29),2) media,
      round(100.0*count(*) filter(where r.data_local>=hoje-29 and r.nota>=case when r.metrica='rostos_5' then 4 else 8 end)/
        nullif(count(*) filter(where r.data_local>=hoje-29),0),2) satisfacao,
      count(*) total
    from hospital.respostas r
    join hospital.setores s on s.id=r.setor_id and s.ativo
    group by r.setor_id,s.nome,r.metrica
  loop
    select * into anterior from hospital.tv_publicacoes
      where setor_id=g.setor_id and metrica=g.metrica;
    if g.quantidade>=minimo and g.total-coalesce(anterior.total_coletado,0)>=minimo
       and (anterior.publicado_em is null or anterior.publicado_em<=now()-interval '15 minutes') then
      insert into hospital.tv_publicacoes(setor_id,metrica,n,media,satisfacao,total_coletado,publicado_em,inicio,fim)
      values(g.setor_id,g.metrica,g.quantidade,g.media,g.satisfacao,g.total,now(),hoje-29,hoje)
      on conflict(setor_id,metrica) where setor_id is not null
      do update set n=excluded.n,media=excluded.media,satisfacao=excluded.satisfacao,
        total_coletado=excluded.total_coletado,publicado_em=excluded.publicado_em,
        inicio=excluded.inicio,fim=excluded.fim;
      n:=n+1;
    end if;
  end loop;
  perform hospital.auditar('publicar_tv','tv_publicacoes',null,jsonb_build_object('grupos',n));
  return n;
end $$;

commit;
