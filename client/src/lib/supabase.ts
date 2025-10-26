import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://oprkojzvnvhwqwkmgloo.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9wcmtvanp2bnZod3F3a21nbG9vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE0NzUxNjksImV4cCI6MjA3NzA1MTE2OX0.7et5jEt8ftebbyQXzVevLi92mhEG74y0Kw9C1BDuIqI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
