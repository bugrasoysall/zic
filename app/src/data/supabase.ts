/**
 * Supabase istemcisi. Anahtarlar app/.env'den gelir (EXPO_PUBLIC_…); bu "publishable/anon" anahtar istemciye
 * gömülmek için tasarlanmıştır, verileri veritabanındaki RLS kuralları korur. service_role anahtarı asla buraya girmez.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anahtar = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseHazir = !!(url && anahtar);

export const supabase = createClient(url || 'http://localhost', anahtar || 'eksik', {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Uygulama ön plandayken oturum yenilensin, arka plandayken dursun (Supabase'in RN önerisi)
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (durum) => {
    if (durum === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
