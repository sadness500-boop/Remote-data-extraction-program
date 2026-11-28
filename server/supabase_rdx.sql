-- =====================================================================
--  S-Tec Remote Data Extraction Program(데이터 추출 프로그램) — 통합 로그인 서버 작업
--  Designed & Developed by Rat Rae Choi
--
--  ● 어디에 실행하나요?  통합 로그인 Supabase 프로젝트 → SQL Editor → 이 파일 전체 붙여넣기 → Run
--  ● 무엇을 하나요?
--    1) 통합관리 시스템 「프로그램 등록부」(program_registry)에 데이터 추출 프로그램(rdx)을 등록
--       - 순서 sort 105 : 「성과 관리 시스템」(100)과 「통합 출입관리 시스템」(110) 사이
--    2) 「🔐 프로그램별 권한」(app_access)에서 rdx를 지정할 수 있게 함 (앱 코드 제한 조건이 있으면 풉니다)
--  ● 파일·본문 자료는 서버에 올리지 않습니다(각 PC 브라우저에만 저장) — 자료 표는 만들지 않습니다.
--  ● 기존 자료는 지우지 않습니다. 다시 실행해도 안전합니다.
-- =====================================================================
do $$
declare c record;
begin
  if to_regclass('public.program_registry') is not null then
    insert into public.program_registry (code, name, full_name, url, icon, color, sort, uses_access, version, note)
    values ('rdx', '데이터 추출 프로그램', 'S-Tec Remote Data Extraction Program',
            'https://sadness500-boop.github.io/Remote-data-extraction-program/', 'assets/apps/rdx.png', '#1D4ED8', 105, true, '2.1.0',
            '이 PC·외장하드 자료 색인 · 전체 본문 분석·통합 검색 · 고객사 요청자료 순번별 자동 정리 · 기준연도 자료 부족 알림')
    on conflict (code) do update set name = excluded.name, url = excluded.url, icon = excluded.icon, full_name = excluded.full_name,
      color = excluded.color, sort = excluded.sort, uses_access = excluded.uses_access, version = excluded.version, note = excluded.note;
  else
    raise notice 'program_registry 표가 없습니다 — 통합관리 시스템의 server/supabase_integrated.sql 을 먼저 실행하세요';
  end if;
  if to_regclass('public.app_access') is not null then
    for c in select conname from pg_constraint
             where conrelid = 'public.app_access'::regclass and contype = 'c'
               and pg_get_constraintdef(oid) ilike '%(app = ANY%'
    loop
      execute format('alter table public.app_access drop constraint %I', c.conname);
    end loop;
  end if;
end $$;

-- 확인: 성과 관리(100) → 데이터 추출(105) → 통합 출입관리(110)
select code, name, sort from public.program_registry where sort between 90 and 120 order by sort;
