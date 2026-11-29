import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Mevcut Vercel değişken adları korunur; yalnızca tarayıcıya açık Supabase anahtarı eşlenir.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      ?? process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
      ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  },
};

export default nextConfig;
