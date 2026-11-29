-- Allow signed-in clients to create rooms for the three standalone race/reflex modes.
-- Each SECURITY DEFINER function validates auth.uid() and the requested game mode.
REVOKE ALL ON FUNCTION public.create_parkur_room_secure(varchar, varchar, varchar, integer, integer, text[], boolean, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_parkur_room_secure(varchar, varchar, varchar, integer, integer, text[], boolean, text, text) TO authenticated;

REVOKE ALL ON FUNCTION public.create_kivilcim_room_secure(varchar, varchar, varchar, integer, integer, text[], boolean, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_kivilcim_room_secure(varchar, varchar, varchar, integer, integer, text[], boolean, text, text) TO authenticated;

REVOKE ALL ON FUNCTION public.create_kizilkure_room_secure(varchar, varchar, varchar, integer, integer, text[], boolean, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_kizilkure_room_secure(varchar, varchar, varchar, integer, integer, text[], boolean, text, text) TO authenticated;
