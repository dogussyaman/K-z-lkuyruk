-- Candy Match Arena: server-authoritative Match-3 arcade mode.
-- This migration is local-only until reconciled and tested on a disposable Supabase branch.

ALTER TABLE public.rooms DROP CONSTRAINT IF EXISTS rooms_game_mode_check;
ALTER TABLE public.rooms ADD CONSTRAINT rooms_game_mode_check CHECK (game_mode = ANY (ARRAY[
  'classic','survival','suspicious','blitz','team_battle','secret_missions','double_trap',
  'golden_question','detective_fox','gizli_tilki','orman_hazinesi',
  'critical_signal','drawing_chain','kitchen_chaos','pirate_cannon','candy_match_arena'
]));

ALTER TABLE kizilkuyruk_private.arcade_sessions
  DROP CONSTRAINT IF EXISTS arcade_sessions_mode_check;
ALTER TABLE kizilkuyruk_private.arcade_sessions
  ADD CONSTRAINT arcade_sessions_mode_check CHECK (mode IN (
    'critical_signal','drawing_chain','kitchen_chaos','pirate_cannon','candy_match_arena'
  ));

CREATE TABLE IF NOT EXISTS kizilkuyruk_private.candy_players (
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  player_id uuid NOT NULL,
  level integer NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 10),
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  completed_levels integer NOT NULL DEFAULT 0 CHECK (completed_levels BETWEEN 0 AND 10),
  board jsonb NOT NULL DEFAULT '[]'::jsonb,
  seed bigint NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'playing' CHECK (status IN ('playing','level_complete','failed','finished')),
  credits integer NOT NULL DEFAULT 0 CHECK (credits >= 0),
  ability_history jsonb NOT NULL DEFAULT '[]'::jsonb,
  level_deadline timestamptz,
  state_version integer NOT NULL DEFAULT 1,
  PRIMARY KEY (room_id, player_id)
);

CREATE TABLE IF NOT EXISTS kizilkuyruk_private.candy_move_events (
  room_id uuid NOT NULL,
  player_id uuid NOT NULL,
  event_id text NOT NULL,
  step integer NOT NULL,
  board_before jsonb NOT NULL,
  board_after jsonb NOT NULL,
  score_delta integer NOT NULL DEFAULT 0,
  cascades integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, player_id, event_id)
);

CREATE TABLE IF NOT EXISTS kizilkuyruk_private.candy_ability_events (
  room_id uuid NOT NULL,
  player_id uuid NOT NULL,
  event_id text NOT NULL,
  ability text NOT NULL,
  target_player_id uuid,
  cost integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, player_id, event_id)
);

ALTER TABLE kizilkuyruk_private.candy_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE kizilkuyruk_private.candy_move_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE kizilkuyruk_private.candy_ability_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON kizilkuyruk_private.candy_players,kizilkuyruk_private.candy_move_events,kizilkuyruk_private.candy_ability_events
  FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION kizilkuyruk_private.candy_target(p_level integer)
RETURNS integer LANGUAGE sql IMMUTABLE SET search_path=pg_catalog,public AS $function$
  SELECT 900 + (greatest(p_level,1)-1) * 650;
$function$;

CREATE OR REPLACE FUNCTION kizilkuyruk_private.candy_generate_board(p_seed bigint)
RETURNS jsonb LANGUAGE plpgsql VOLATILE SET search_path=pg_catalog,public AS $function$
DECLARE
  v_board jsonb := '[]'::jsonb;
  v_value integer;
  v_row integer;
  v_col integer;
  v_seed bigint := p_seed;
BEGIN
  FOR v_row IN 0..7 LOOP
    FOR v_col IN 0..7 LOOP
      LOOP
        v_seed := (1664525 * v_seed + 1013904223) % 2147483647;
        IF v_seed < 0 THEN v_seed := v_seed + 2147483647; END IF;
        v_value := (v_seed % 5);
        IF v_col >= 2
          AND (v_board->>((v_row*8)+(v_col-1)))::int = v_value
          AND (v_board->>((v_row*8)+(v_col-2)))::int = v_value THEN
          CONTINUE;
        END IF;
        IF v_row >= 2
          AND (v_board->>((v_row-2)*8+v_col))::int = v_value
          AND (v_board->>((v_row-1)*8+v_col))::int = v_value THEN
          CONTINUE;
        END IF;
        v_board := v_board || to_jsonb(v_value);
        EXIT;
      END LOOP;
    END LOOP;
  END LOOP;
  RETURN v_board;
END;
$function$;

CREATE OR REPLACE FUNCTION kizilkuyruk_private.candy_matches(p_board jsonb)
RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path=pg_catalog,public AS $function$
DECLARE
  v_result jsonb := '[]'::jsonb;
  v_row integer; v_col integer; v_start integer; v_r integer; v_c integer;
BEGIN
  FOR v_row IN 0..7 LOOP
    v_start := 0;
    FOR v_col IN 1..8 LOOP
      IF v_col < 8 AND (p_board->(v_row*8+v_col))::int = (p_board->(v_row*8+v_start))::int THEN CONTINUE; END IF;
      IF v_col-v_start >= 3 THEN
        FOR v_c IN v_start..(v_col-1) LOOP v_result := v_result || jsonb_build_array(v_row*8+v_c); END LOOP;
      END IF;
      v_start := v_col;
    END LOOP;
  END LOOP;
  FOR v_col IN 0..7 LOOP
    v_start := 0;
    FOR v_row IN 1..8 LOOP
      IF v_row < 8 AND (p_board->(v_row*8+v_col))::int = (p_board->(v_start*8+v_col))::int THEN CONTINUE; END IF;
      IF v_row-v_start >= 3 THEN
        FOR v_r IN v_start..(v_row-1) LOOP v_result := v_result || jsonb_build_array(v_r*8+v_col); END LOOP;
      END IF;
      v_start := v_row;
    END LOOP;
  END LOOP;
  RETURN v_result;
END;
$function$;

CREATE OR REPLACE FUNCTION kizilkuyruk_private.candy_swap(p_board jsonb,p_from integer,p_to integer)
RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path=pg_catalog,public AS $function$
DECLARE v_result jsonb := p_board; v_a integer; v_b integer;
BEGIN
  v_a := (p_board->p_from)::int;
  v_b := (p_board->p_to)::int;
  v_result := jsonb_set(v_result,ARRAY[p_from::text],to_jsonb(v_b),true);
  v_result := jsonb_set(v_result,ARRAY[p_to::text],to_jsonb(v_a),true);
  RETURN v_result;
END;
$function$;

CREATE OR REPLACE FUNCTION kizilkuyruk_private.candy_has_move(p_board jsonb)
RETURNS boolean LANGUAGE plpgsql IMMUTABLE SET search_path=pg_catalog,public AS $function$
DECLARE v_row integer; v_col integer; v_from integer; v_to integer; v_swap jsonb;
BEGIN
  FOR v_row IN 0..7 LOOP
    FOR v_col IN 0..7 LOOP
      v_from := v_row*8+v_col;
      IF v_col < 7 THEN
        v_swap := kizilkuyruk_private.candy_swap(p_board,v_from,v_from+1);
        IF jsonb_array_length(kizilkuyruk_private.candy_matches(v_swap)) > 0 THEN RETURN true; END IF;
      END IF;
      IF v_row < 7 THEN
        v_swap := kizilkuyruk_private.candy_swap(p_board,v_from,v_from+8);
        IF jsonb_array_length(kizilkuyruk_private.candy_matches(v_swap)) > 0 THEN RETURN true; END IF;
      END IF;
    END LOOP;
  END LOOP;
  RETURN false;
END;
$function$;

CREATE OR REPLACE FUNCTION kizilkuyruk_private.candy_resolve(p_board jsonb,p_seed bigint)
RETURNS TABLE(board jsonb, cleared integer, cascades integer, points integer)
LANGUAGE plpgsql VOLATILE SET search_path=pg_catalog,public AS $function$
DECLARE
  v_board jsonb := p_board;
  v_matches jsonb;
  v_match integer;
  v_row integer;
  v_col integer;
  v_write integer;
  v_value integer;
  v_cleared integer := 0;
  v_cascades integer := 0;
  v_count integer;
  v_seed bigint := p_seed;
BEGIN
  LOOP
    v_matches := kizilkuyruk_private.candy_matches(v_board);
    v_count := jsonb_array_length(v_matches);
    EXIT WHEN v_count = 0 OR v_cascades >= 12;
    v_cascades := v_cascades + 1;
    v_cleared := v_cleared + v_count;
    FOR v_row IN 0..(v_count-1) LOOP
      v_match := (v_matches->v_row)::int;
      v_board := jsonb_set(v_board,ARRAY[v_match::text],'-1'::jsonb,true);
    END LOOP;
    FOR v_col IN 0..7 LOOP
      v_write := 7;
      FOR v_row IN REVERSE 7..0 LOOP
        v_value := (v_board->(v_row*8+v_col))::int;
        IF v_value >= 0 THEN
          v_board := jsonb_set(v_board,ARRAY[(v_write*8+v_col)::text],to_jsonb(v_value),true);
          v_write := v_write - 1;
        END IF;
      END LOOP;
      WHILE v_write >= 0 LOOP
        v_seed := (1664525 * v_seed + 1013904223) % 2147483647;
        IF v_seed < 0 THEN v_seed := v_seed + 2147483647; END IF;
        v_value := v_seed % 5;
        v_board := jsonb_set(v_board,ARRAY[(v_write*8+v_col)::text],to_jsonb(v_value),true);
        v_write := v_write - 1;
      END LOOP;
    END LOOP;
  END LOOP;
  IF NOT kizilkuyruk_private.candy_has_move(v_board) THEN
    v_seed := v_seed + 1;
    v_board := kizilkuyruk_private.candy_generate_board(v_seed);
  END IF;
  RETURN QUERY SELECT v_board,v_cleared,v_cascades,(v_cleared*100 + greatest(v_cascades-1,0)*250)::integer;
END;
$function$;

CREATE OR REPLACE FUNCTION public.candy_start_secure(p_room_code text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE
  v_room public.rooms;
  v_player record;
  v_seed bigint;
  v_index integer := 0;
BEGIN
  SELECT * INTO v_room FROM public.rooms r
  WHERE r.code=upper(trim(p_room_code)) AND r.game_mode='candy_match_arena'
  FOR UPDATE;
  IF v_room.id IS NULL THEN RAISE EXCEPTION 'Şeker Arenası odası bulunamadı'; END IF;
  IF v_room.host_id<>auth.uid() THEN RAISE EXCEPTION 'Yalnızca ev sahibi başlatabilir'; END IF;
  IF v_room.phase<> 'lobby' THEN RAISE EXCEPTION 'Oyun zaten başladı'; END IF;
  IF (SELECT count(*) FROM public.room_players WHERE room_id=v_room.id AND is_active AND kicked_at IS NULL) < v_room.min_players THEN
    RAISE EXCEPTION 'Oyuncu sayısı yetersiz';
  END IF;

  DELETE FROM kizilkuyruk_private.candy_move_events WHERE room_id=v_room.id;
  DELETE FROM kizilkuyruk_private.candy_ability_events WHERE room_id=v_room.id;
  DELETE FROM kizilkuyruk_private.candy_players WHERE room_id=v_room.id;
  v_seed := abs(hashtext(v_room.code || ':' || extract(epoch from now())::text))::bigint;
  FOR v_player IN
    SELECT player_id FROM public.room_players
    WHERE room_id=v_room.id AND is_active AND kicked_at IS NULL
  LOOP
    INSERT INTO kizilkuyruk_private.candy_players(room_id,player_id,board,seed,level_deadline)
    VALUES(v_room.id,v_player.player_id,kizilkuyruk_private.candy_generate_board(v_seed+v_index*97),v_seed,now()+interval '120 seconds');
    v_index := v_index + 1;
  END LOOP;
  UPDATE public.room_players SET score=0 WHERE room_id=v_room.id;
  DELETE FROM kizilkuyruk_private.arcade_sessions WHERE room_id=v_room.id;
  INSERT INTO kizilkuyruk_private.arcade_sessions(room_id,mode,phase,step,deadline,public_state,secret_state)
  VALUES(v_room.id,'candy_match_arena','play',1,now()+interval '120 seconds',
    jsonb_build_object('level',1,'target',900,'players','{}'),jsonb_build_object('matchStatus','playing'));
  UPDATE public.rooms SET phase='question',current_round=1,finished_at=NULL,updated_at=now(),state_version=state_version+1
  WHERE id=v_room.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.candy_state_secure(p_room_code text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE
  v_room uuid;
  v_me kizilkuyruk_private.candy_players;
  v_players jsonb;
  v_room_phase text;
  v_session_phase text;
  v_winners uuid[];
  v_result text;
BEGIN
  v_room := kizilkuyruk_private.arcade_room(p_room_code);
  SELECT r.phase::text INTO v_room_phase FROM public.rooms r WHERE r.id=v_room;
  SELECT s.phase,s.winner_ids,s.result INTO v_session_phase,v_winners,v_result
  FROM kizilkuyruk_private.arcade_sessions s WHERE s.room_id=v_room;
  SELECT * INTO v_me FROM kizilkuyruk_private.candy_players
  WHERE room_id=v_room AND player_id=auth.uid();
  IF NOT FOUND THEN RETURN jsonb_build_object('phase','lobby'); END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id',c.player_id,'name',p.name,'avatarKey',p.avatar_key,'isBot',p.is_bot,'isHost',p.is_host,
    'submitted',c.status='level_complete','score',c.score,'level',c.level,
    'completed',c.completed_levels,'status',c.status
  ) ORDER BY c.score DESC,p.joined_at),'[]'::jsonb) INTO v_players
  FROM kizilkuyruk_private.candy_players c
  JOIN public.room_players p ON p.room_id=c.room_id AND p.player_id=c.player_id
  WHERE c.room_id=v_room;

  RETURN jsonb_build_object(
    'mode','candy_match_arena',
    'phase',CASE WHEN v_room_phase='game_over' OR v_session_phase='finished' THEN 'finished' ELSE 'play' END,
    'step',coalesce(v_me.level,1),
    'stateVersion',v_me.state_version,
    'deadline',v_me.level_deadline,
    'isHost',(SELECT host_id=auth.uid() FROM public.rooms WHERE id=v_room),
    'canAct',v_me.status='playing' AND v_room_phase<>'game_over',
    'currentPlayerId',auth.uid(),
    'public',jsonb_build_object('level',v_me.level,'target',kizilkuyruk_private.candy_target(v_me.level),'seconds',120),
    'me',jsonb_build_object('board',v_me.board,'score',v_me.score,'credits',v_me.credits,
      'completedLevels',v_me.completed_levels,'status',v_me.status,'abilityHistory',v_me.ability_history),
    'players',v_players,
    'winnerIds',to_jsonb(coalesce(v_winners,'{}'::uuid[])),
    'result',v_result
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.candy_move_secure(p_room_code text,p_event_id text,p_step integer,p_from integer,p_to integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE
  v_room uuid; v_player kizilkuyruk_private.candy_players; v_swap jsonb; v_result record;
  v_from_row integer; v_from_col integer; v_to_row integer; v_to_col integer;
  v_next_level integer; v_next_score integer;
BEGIN
  v_room := kizilkuyruk_private.arcade_room(p_room_code);
  IF coalesce(length(trim(p_event_id)),0)=0 THEN RAISE EXCEPTION 'Etkinlik kimliği gerekli'; END IF;
  IF EXISTS(SELECT 1 FROM kizilkuyruk_private.candy_move_events WHERE room_id=v_room AND player_id=auth.uid() AND event_id=p_event_id) THEN RETURN; END IF;
  SELECT * INTO v_player FROM kizilkuyruk_private.candy_players WHERE room_id=v_room AND player_id=auth.uid() FOR UPDATE;
  IF NOT FOUND OR v_player.status<> 'playing' THEN RAISE EXCEPTION 'Bu aşamada hamle yapılamaz'; END IF;
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(v_player.ability_history) AS effect
    WHERE effect->>'received' IN ('lock_cells','freeze','obstacle')
      AND nullif(effect->>'until','')::timestamptz > now()
  ) THEN
    RAISE EXCEPTION 'Rakip yeteneği nedeniyle hamlelerin geçici olarak kilitlendi';
  END IF;
  IF v_player.level<>p_step THEN RAISE EXCEPTION 'Eski hamle isteği'; END IF;
  IF v_player.level_deadline IS NOT NULL AND v_player.level_deadline<now() THEN
    UPDATE kizilkuyruk_private.candy_players SET status='failed',state_version=state_version+1 WHERE room_id=v_room AND player_id=auth.uid();
    RETURN;
  END IF;
  IF p_from<0 OR p_from>63 OR p_to<0 OR p_to>63 THEN RAISE EXCEPTION 'Geçersiz hücre'; END IF;
  v_from_row := p_from/8; v_from_col := p_from%8; v_to_row := p_to/8; v_to_col := p_to%8;
  IF abs(v_from_row-v_to_row)+abs(v_from_col-v_to_col)<>1 THEN RAISE EXCEPTION 'Yalnızca bitişik şekerler değiştirilebilir'; END IF;
  v_swap := kizilkuyruk_private.candy_swap(v_player.board,p_from,p_to);
  IF jsonb_array_length(kizilkuyruk_private.candy_matches(v_swap))=0 THEN RAISE EXCEPTION 'Geçerli bir eşleşme değil'; END IF;
  SELECT * INTO v_result FROM kizilkuyruk_private.candy_resolve(v_swap,v_player.seed+v_player.score) r;
  v_next_score := v_player.score + v_result.points;
  v_next_level := v_player.level;
  IF v_next_score >= kizilkuyruk_private.candy_target(v_player.level) THEN
    v_next_level := least(v_player.level+1,10);
    UPDATE kizilkuyruk_private.candy_players
    SET score=v_next_score,level=v_next_level,completed_levels=v_player.completed_levels+1,
        board=kizilkuyruk_private.candy_generate_board(v_player.seed+v_next_level*97),
        status=CASE WHEN v_player.level=10 THEN 'finished' ELSE 'level_complete' END,
        level_deadline=CASE WHEN v_player.level=10 THEN NULL ELSE now()+interval '120 seconds' END,
        credits=credits+3,state_version=state_version+1
    WHERE room_id=v_room AND player_id=auth.uid();
  ELSE
    UPDATE kizilkuyruk_private.candy_players
    SET score=v_next_score,board=v_result.board,state_version=state_version+1
    WHERE room_id=v_room AND player_id=auth.uid();
  END IF;
  INSERT INTO kizilkuyruk_private.candy_move_events(room_id,player_id,event_id,step,board_before,board_after,score_delta,cascades)
  VALUES(v_room,auth.uid(),p_event_id,p_step,v_player.board,v_result.board,v_result.points,v_result.cascades);
END;
$function$;

CREATE OR REPLACE FUNCTION public.candy_ability_secure(
  p_room_code text,p_event_id text,p_ability text,p_target_player_id uuid
)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE
  v_room uuid;
  v_me kizilkuyruk_private.candy_players;
  v_target kizilkuyruk_private.candy_players;
  v_cost integer;
  v_shielded boolean := false;
BEGIN
  v_room := kizilkuyruk_private.arcade_room(p_room_code);
  IF coalesce(length(trim(p_event_id)),0)=0 THEN RAISE EXCEPTION 'Etkinlik kimliği gerekli'; END IF;
  IF EXISTS(SELECT 1 FROM kizilkuyruk_private.candy_ability_events
    WHERE room_id=v_room AND player_id=auth.uid() AND event_id=p_event_id) THEN RETURN; END IF;
  SELECT * INTO v_me FROM kizilkuyruk_private.candy_players
  WHERE room_id=v_room AND player_id=auth.uid() FOR UPDATE;
  IF NOT FOUND OR v_me.status<>'playing' THEN RAISE EXCEPTION 'Yetenek kullanılamaz'; END IF;

  v_cost := CASE p_ability
    WHEN 'extra_time' THEN 2 WHEN 'shield' THEN 3 WHEN 'shuffle' THEN 2
    WHEN 'score_bonus' THEN 4 WHEN 'lock_cells' THEN 4 WHEN 'time_penalty' THEN 5
    WHEN 'freeze' THEN 5 WHEN 'obstacle' THEN 6 ELSE 999
  END;
  IF v_cost=999 THEN RAISE EXCEPTION 'Geçersiz yetenek'; END IF;
  IF v_me.credits < v_cost THEN RAISE EXCEPTION 'Yeterli puan kredisi yok'; END IF;

  IF p_ability IN ('lock_cells','time_penalty','freeze','obstacle') THEN
    IF p_target_player_id IS NULL OR p_target_player_id=auth.uid() THEN RAISE EXCEPTION 'Geçerli rakip gerekli'; END IF;
    SELECT * INTO v_target FROM kizilkuyruk_private.candy_players
    WHERE room_id=v_room AND player_id=p_target_player_id FOR UPDATE;
    IF NOT FOUND OR v_target.status<>'playing' THEN RAISE EXCEPTION 'Rakip şu anda hedef alınamaz'; END IF;
    SELECT EXISTS (
      SELECT 1 FROM jsonb_array_elements(v_target.ability_history) AS effect
      WHERE nullif(effect->>'shieldUntil','')::timestamptz > now()
    ) INTO v_shielded;
  END IF;

  UPDATE kizilkuyruk_private.candy_players
  SET credits=credits-v_cost,
      level_deadline=CASE WHEN p_ability='extra_time' THEN level_deadline+interval '15 seconds' ELSE level_deadline END,
      ability_history=ability_history || jsonb_build_object('ability',p_ability,'target',p_target_player_id,'createdAt',now()),
      state_version=state_version+1
  WHERE room_id=v_room AND player_id=auth.uid();

  IF p_ability='shuffle' THEN
    UPDATE kizilkuyruk_private.candy_players
    SET board=kizilkuyruk_private.candy_generate_board(seed+state_version*31),state_version=state_version+1
    WHERE room_id=v_room AND player_id=auth.uid();
  ELSIF p_ability='score_bonus' THEN
    UPDATE kizilkuyruk_private.candy_players SET score=score+500,state_version=state_version+1
    WHERE room_id=v_room AND player_id=auth.uid();
  ELSIF p_ability='shield' THEN
    UPDATE kizilkuyruk_private.candy_players
    SET ability_history=ability_history || jsonb_build_object('shieldUntil',now()+interval '30 seconds'),
        state_version=state_version+1
    WHERE room_id=v_room AND player_id=auth.uid();
  ELSIF p_ability IN ('lock_cells','freeze','obstacle') AND NOT v_shielded THEN
    UPDATE kizilkuyruk_private.candy_players
    SET ability_history=ability_history || jsonb_build_object('received',p_ability,'until',now()+interval '20 seconds'),
        state_version=state_version+1
    WHERE room_id=v_room AND player_id=p_target_player_id;
  ELSIF p_ability='time_penalty' AND NOT v_shielded THEN
    UPDATE kizilkuyruk_private.candy_players
    SET level_deadline=greatest(now(),level_deadline-interval '15 seconds'),
        state_version=state_version+1
    WHERE room_id=v_room AND player_id=p_target_player_id;
  END IF;

  INSERT INTO kizilkuyruk_private.candy_ability_events(room_id,player_id,event_id,ability,target_player_id,cost)
  VALUES(v_room,auth.uid(),p_event_id,p_ability,p_target_player_id,v_cost);
END;
$function$;

CREATE OR REPLACE FUNCTION public.candy_advance_secure(p_room_code text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE
  v_room uuid;
  v_player record;
  v_total integer;
  v_done integer;
  v_high_score integer;
  v_winners uuid[];
  v_result text;
BEGIN
  v_room := kizilkuyruk_private.arcade_room(p_room_code);
  IF (SELECT host_id FROM public.rooms WHERE id=v_room)<>auth.uid() THEN
    RAISE EXCEPTION 'Şeker Arenası aşamasını yalnızca oda sahibi ilerletebilir';
  END IF;

  FOR v_player IN
    SELECT * FROM kizilkuyruk_private.candy_players
    WHERE room_id=v_room AND status='level_complete'
    FOR UPDATE
  LOOP
    UPDATE kizilkuyruk_private.candy_players
    SET status='playing',
        level_deadline=now()+interval '120 seconds',
        board=kizilkuyruk_private.candy_generate_board(seed+level*97),
        state_version=state_version+1
    WHERE room_id=v_room AND player_id=v_player.player_id;
  END LOOP;

  UPDATE kizilkuyruk_private.candy_players
  SET status='failed',state_version=state_version+1
  WHERE room_id=v_room AND status='playing'
    AND level_deadline IS NOT NULL AND level_deadline<now();

  SELECT count(*),count(*) FILTER (WHERE status IN ('finished','failed'))
  INTO v_total,v_done
  FROM kizilkuyruk_private.candy_players WHERE room_id=v_room;

  IF v_total>0 AND v_done=v_total THEN
    SELECT max(score) INTO v_high_score
    FROM kizilkuyruk_private.candy_players WHERE room_id=v_room;
    SELECT array_agg(player_id ORDER BY player_id) INTO v_winners
    FROM kizilkuyruk_private.candy_players
    WHERE room_id=v_room AND score=v_high_score;

    v_result := format('Şeker Arenası tamamlandı. En yüksek skor: %s puan.',coalesce(v_high_score,0));

    UPDATE public.room_players rp
    SET score=cp.score
    FROM kizilkuyruk_private.candy_players cp
    WHERE cp.room_id=v_room AND cp.player_id=rp.player_id AND rp.room_id=v_room;

    UPDATE kizilkuyruk_private.arcade_sessions
    SET phase='finished',deadline=NULL,winner_ids=coalesce(v_winners,'{}'::uuid[]),
        result=v_result,updated_at=now()
    WHERE room_id=v_room;

    UPDATE public.rooms
    SET phase='game_over',finished_at=coalesce(finished_at,now()),
        updated_at=now(),state_version=state_version+1
    WHERE id=v_room AND phase<>'game_over';
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION kizilkuyruk_private.arcade_room(p_code text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_room_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Oturum açmalısın'; END IF;
  SELECT r.id INTO v_room_id
  FROM public.rooms r JOIN public.room_players p ON p.room_id=r.id
  WHERE r.code=upper(trim(p_code)) AND p.player_id=auth.uid()
    AND p.is_active AND p.kicked_at IS NULL
    AND r.game_mode IN (
      'critical_signal','drawing_chain','kitchen_chaos','pirate_cannon','candy_match_arena'
    );
  IF v_room_id IS NULL THEN RAISE EXCEPTION 'Bu oyun odasına erişimin yok'; END IF;
  RETURN v_room_id;
END;
$function$;

ALTER FUNCTION public.create_room_with_mode_secure(
  character varying,character varying,character varying,integer,integer,text[],boolean,text,text
) RENAME TO create_room_with_mode_secure_legacy;

CREATE OR REPLACE FUNCTION public.create_room_with_mode_secure(
  p_code character varying,p_name character varying,p_avatar_key character varying,
  p_total_rounds integer,p_round_seconds integer,p_categories text[],
  p_is_private boolean,p_password text,p_game_mode text
)
RETURNS TABLE(room_id uuid,room_code character varying,host_id uuid)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_result record;
BEGIN
  IF p_game_mode='candy_match_arena' THEN
    SELECT created.room_id,created.room_code,created.host_id
    INTO v_result
    FROM public.create_room_secure(
      p_code,p_name,p_avatar_key,p_total_rounds,120,p_categories,p_is_private,p_password
    ) AS created;
  ELSE
    RETURN QUERY SELECT * FROM public.create_room_with_mode_secure_legacy(
      p_code,p_name,p_avatar_key,p_total_rounds,p_round_seconds,p_categories,p_is_private,p_password,p_game_mode
    );
    RETURN;
  END IF;
  UPDATE public.rooms
  SET game_mode='candy_match_arena',min_players=2,max_players=8,round_seconds=120,
      survival_finished=false,updated_at=now()
  WHERE id=v_result.room_id;
  RETURN QUERY SELECT v_result.room_id,v_result.room_code,v_result.host_id;
END;
$function$;

ALTER FUNCTION public.arcade_start_secure(text,text) RENAME TO arcade_start_secure_legacy;
CREATE OR REPLACE FUNCTION public.arcade_start_secure(p_room_code text,p_expected_mode text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
BEGIN
  IF p_expected_mode='candy_match_arena' THEN PERFORM public.candy_start_secure(p_room_code); ELSE PERFORM public.arcade_start_secure_legacy(p_room_code,p_expected_mode); END IF;
END;
$function$;

ALTER FUNCTION public.arcade_state_secure(text) RENAME TO arcade_state_secure_legacy;
CREATE OR REPLACE FUNCTION public.arcade_state_secure(p_room_code text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_mode text;
BEGIN
  SELECT r.game_mode INTO v_mode FROM public.rooms r
  JOIN public.room_players p ON p.room_id=r.id
  WHERE r.code=upper(trim(p_room_code)) AND p.player_id=auth.uid() AND p.is_active;
  IF v_mode='candy_match_arena' THEN RETURN public.candy_state_secure(p_room_code); END IF;
  RETURN public.arcade_state_secure_legacy(p_room_code);
END;
$function$;

ALTER FUNCTION public.arcade_action_secure(text,integer,jsonb) RENAME TO arcade_action_secure_legacy;
CREATE OR REPLACE FUNCTION public.arcade_action_secure(p_room_code text,p_step integer,p_payload jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_mode text;
BEGIN
  SELECT r.game_mode INTO v_mode FROM public.rooms r
  JOIN public.room_players p ON p.room_id=r.id
  WHERE r.code=upper(trim(p_room_code)) AND p.player_id=auth.uid() AND p.is_active;
  IF v_mode='candy_match_arena' THEN
    PERFORM public.candy_move_secure(
      p_room_code,
      coalesce(p_payload->>'eventId',p_payload->>'id',md5(p_payload::text||p_step::text)),
      p_step,
      (p_payload->>'from')::int,
      (p_payload->>'to')::int
    );
  ELSE
    PERFORM public.arcade_action_secure_legacy(p_room_code,p_step,p_payload);
  END IF;
END;
$function$;

ALTER FUNCTION public.arcade_advance_secure(text,integer) RENAME TO arcade_advance_secure_legacy;
CREATE OR REPLACE FUNCTION public.arcade_advance_secure(p_room_code text,p_step integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,public AS $function$
DECLARE v_mode text;
BEGIN
  SELECT r.game_mode INTO v_mode FROM public.rooms r
  JOIN public.room_players p ON p.room_id=r.id
  WHERE r.code=upper(trim(p_room_code)) AND p.player_id=auth.uid() AND p.is_active;
  IF v_mode='candy_match_arena' THEN PERFORM public.candy_advance_secure(p_room_code); ELSE PERFORM public.arcade_advance_secure_legacy(p_room_code,p_step); END IF;
END;
$function$;



REVOKE ALL ON FUNCTION
  kizilkuyruk_private.candy_target(integer),
  kizilkuyruk_private.candy_generate_board(bigint),
  kizilkuyruk_private.candy_matches(jsonb),
  kizilkuyruk_private.candy_swap(jsonb,integer,integer),
  kizilkuyruk_private.candy_has_move(jsonb),
  kizilkuyruk_private.candy_resolve(jsonb,bigint),
  kizilkuyruk_private.arcade_room(text)
FROM PUBLIC,anon,authenticated;

REVOKE ALL ON FUNCTION public.create_room_with_mode_secure(
  character varying,character varying,character varying,integer,integer,text[],boolean,text,text
),public.arcade_start_secure(text,text),public.arcade_state_secure(text),
  public.arcade_action_secure(text,integer,jsonb),public.arcade_advance_secure(text,integer)
FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.create_room_with_mode_secure(
  character varying,character varying,character varying,integer,integer,text[],boolean,text,text
),public.arcade_start_secure(text,text),public.arcade_state_secure(text),
  public.arcade_action_secure(text,integer,jsonb),public.arcade_advance_secure(text,integer)
TO authenticated,service_role;

REVOKE ALL ON FUNCTION public.candy_start_secure(text),public.candy_state_secure(text),
  public.candy_move_secure(text,text,integer,integer,integer),
  public.candy_ability_secure(text,text,text,uuid),
  public.candy_advance_secure(text)
FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.candy_start_secure(text),public.candy_state_secure(text),
  public.candy_move_secure(text,text,integer,integer,integer),
  public.candy_ability_secure(text,text,text,uuid),
  public.candy_advance_secure(text)
TO authenticated;
