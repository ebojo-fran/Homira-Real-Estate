import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

function createUnavailableClient() {
  const missingEnvError = {
    message: 'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
  }
  const createQueryBuilder = () => {
    const result = Promise.resolve({ data: null, error: missingEnvError })
    const builder = {
      select: () => builder,
      insert: () => builder,
      upsert: () => builder,
      update: () => builder,
      delete: () => builder,
      eq: () => builder,
      order: () => builder,
      limit: () => builder,
      single: () => result,
      maybeSingle: () => result,
      then: (onFulfilled, onRejected) => result.then(onFulfilled, onRejected),
      catch: (onRejected) => result.catch(onRejected),
    }
    return builder
  }

  console.warn(missingEnvError.message)

  return {
    auth: {
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signInWithPassword: () => Promise.resolve({ data: { user: null, session: null }, error: missingEnvError }),
      signUp: () => Promise.resolve({ data: { user: null, session: null }, error: missingEnvError }),
      signOut: () => Promise.resolve({ error: null }),
    },
    from: () => createQueryBuilder(),
  }
}

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : createUnavailableClient()