'use client';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
let client:SupabaseClient|null=null;
export function getSupabaseClient():SupabaseClient|null{
 if(typeof window==='undefined')return null;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL??process.env.EXPO_PUBLIC_SUPABASE_URL;
 const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY??process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY??process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY??process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key||!url.startsWith('https://'))return null;
 if(!client)client=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});
 return client;
}
export async function getSignedInName():Promise<string|null>{const sb=getSupabaseClient();if(!sb)return null;const {data}=await sb.auth.getSession();const user=data.session?.user;if(!user)return null;const value=user.user_metadata?.display_name??user.user_metadata?.name;return typeof value==='string'&&value.trim()?value.trim():'Oyuncu';}
