import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = 'https://otdeqjknjkznruqpcjrn.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im90ZGVxamtuamt6bnJ1cXBjanJuIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5MjAyMzU4MiwiZXhwIjoyMTA3NTk5NTgyfQ.oufigCralaGR1qYchGp29vx_uLdWc_PCim11ioxJsvQ';

export const USER_ID = '05178546-8c35-4540-a7d3-41f34e22b303';

export const supabase = createClient<Database>(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
