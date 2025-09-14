import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);

export const saveLegalAnalysis = async (analysis: any) => {
  const { data, error } = await supabase
    .from('legal_analysis')
    .insert([analysis]);
  
  if (error) throw error;
  return data;
};

export const getCachedAnalysis = async (caseName: string) => {
  const { data, error } = await supabase
    .from('legal_analysis')
    .select('*')
    .ilike('case_name', `%${caseName}%`)
    .limit(1);
  
  if (error) throw error;
  return data;
};

export const createChatSession = async () => {
  const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const { data, error } = await supabase
    .from('chat_sessions')
    .insert([{ id: sessionId }]);
  
  if (error) throw error;
  return sessionId;
};
