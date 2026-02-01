import 'react-native-url-polyfill/auto'
import * as SecureStore from 'expo-secure-store'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || ''

const storageKey = 'agrodrone.supabase.session'

const SecureStorage = {
  getItem: async (key: string) => {
    const value = await SecureStore.getItemAsync(`${storageKey}_${key}`)
    return value ?? null
  },
  setItem: async (key: string, value: string) => {
    await SecureStore.setItemAsync(`${storageKey}_${key}`, value)
  },
  removeItem: async (key: string) => {
    await SecureStore.deleteItemAsync(`${storageKey}_${key}`)
  },
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: SecureStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
})
