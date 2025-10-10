import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://gbghmiyzinmcoxqrcteo.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdiZ2htaXl6aW5tY294cXJjdGVvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjAwODM5NTUsImV4cCI6MjA3NTY1OTk1NX0.Vs9S-FIeGXxVywVAQ-b0mRs2-xwhuG_mqf1P10OD40A';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

