import apiClient from '../api/client';
import { supabase } from '../lib/supabase';

export interface AssistantSource {
  title: string;
  source?: string | null;
  similarity?: number | null;
}

export interface AssistantConversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface StoredAssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface AssistantReportContext {
  disease_prediction?: unknown;
  crop_recommendation?: unknown;
}

export interface AssistantReply {
  answer: string;
  sources: AssistantSource[];
  conversation_id: string | null;
}

async function authConfig() {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session?.access_token) throw new Error('Sign in again to use assistant chat history.');
  return { headers: { Authorization: `Bearer ${data.session.access_token}` } };
}

export const assistantService = {
  async listConversations() {
    const response = await apiClient.get<AssistantConversation[]>('/api/v1/rag/conversations', await authConfig());
    return response.data;
  },

  async getMessages(conversationId: string) {
    const response = await apiClient.get<StoredAssistantMessage[]>(
      `/api/v1/rag/conversations/${encodeURIComponent(conversationId)}/messages`,
      await authConfig(),
    );
    return response.data;
  },

  async send(message: string, conversationId?: string, context?: AssistantReportContext) {
    const response = await apiClient.post<AssistantReply>('/api/v1/rag/chat', {
      message,
      conversation_id: conversationId,
      context,
    }, await authConfig());
    return response.data;
  },

  async deleteConversation(conversationId: string) {
    await apiClient.delete(`/api/v1/rag/conversations/${encodeURIComponent(conversationId)}`, await authConfig());
  },
};
