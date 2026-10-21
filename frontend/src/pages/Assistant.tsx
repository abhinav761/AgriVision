import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bot, Loader2, MessageCircle, Plus, RotateCcw, Send, Trash2, UserRound } from 'lucide-react';
import { apiErrorMessage } from '../api/client';
import {
  assistantService,
  type AssistantConversation,
  type AssistantReportContext,
  type AssistantSource,
  type StoredAssistantMessage,
} from '../services/assistantService';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  retryPrompt?: string;
  sources?: AssistantSource[];
}

interface AssistantRouteState {
  initialMessage?: string;
  context?: AssistantReportContext;
}

function asMessage(item: StoredAssistantMessage): Message {
  return {
    id: item.id,
    text: item.content,
    sender: item.role,
    timestamp: new Date(item.created_at),
  };
}

export default function Assistant() {
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as AssistantRouteState | null;
  const handoff = routeState?.initialMessage ? routeState : null;
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversations, setConversations] = useState<AssistantConversation[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingChats, setIsLoadingChats] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const handoffStarted = useRef(false);
  const activeConversation = useRef<string | undefined>(undefined);
  const typing = useRef(false);

  useEffect(() => {
    let active = true;
    void assistantService.listConversations()
      .then((data) => { if (active) { setConversations(data); setHistoryError(null); } })
      .catch((error: unknown) => { if (active) setHistoryError(apiErrorMessage(error, error instanceof Error ? error.message : 'Could not load chat history.')); })
      .finally(() => { if (active) setIsLoadingChats(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const refreshConversations = useCallback(async () => {
    try {
      const data = await assistantService.listConversations();
      setConversations(data);
      setHistoryError(null);
    } catch (error) {
      setHistoryError(apiErrorMessage(error, 'Could not refresh chat history.'));
    }
  }, []);

  const sendToAssistant = useCallback(async (message: string, context?: AssistantReportContext, retryMessageId?: string) => {
    if (typing.current) return;
    typing.current = true;
    setIsTyping(true);
    setDeleteError(null);
    if (retryMessageId) setMessages((current) => current.map((item) => item.id === retryMessageId ? { ...item, retryPrompt: undefined } : item));
    try {
      const response = await assistantService.send(message, activeConversation.current, context);
      if (response.conversation_id) {
        activeConversation.current = response.conversation_id;
        setConversationId(response.conversation_id);
      }
      setMessages((current) => [...current, {
        id: crypto.randomUUID(), text: response.answer, sender: 'assistant', timestamp: new Date(), sources: response.sources ?? [],
      }]);
      void refreshConversations();
    } catch (error) {
      setMessages((current) => [...current, {
        id: crypto.randomUUID(),
        text: apiErrorMessage(error, 'The assistant could not answer. Please try again.'),
        sender: 'assistant', timestamp: new Date(), retryPrompt: message,
      }]);
    } finally {
      typing.current = false;
      setIsTyping(false);
      inputRef.current?.focus();
    }
  }, [refreshConversations]);

  const handleSend = (event: React.FormEvent) => {
    event.preventDefault();
    const message = input.trim();
    if (!message || typing.current) return;
    setMessages((current) => [...current, { id: crypto.randomUUID(), text: message, sender: 'user', timestamp: new Date() }]);
    setInput('');
    void sendToAssistant(message);
  };

  useEffect(() => {
    if (!handoff || isLoadingChats || handoffStarted.current) return;
    handoffStarted.current = true;
    navigate(location.pathname, { replace: true, state: null });
    const message = handoff.initialMessage!;
    const reportText = handoff.context ? `\n\nAttached analysis report:\n${JSON.stringify(handoff.context, null, 2)}` : '';
    setMessages([{ id: crypto.randomUUID(), text: `${message}${reportText}`, sender: 'user', timestamp: new Date() }]);
    void sendToAssistant(message, handoff.context);
  }, [handoff, isLoadingChats, location.pathname, navigate, sendToAssistant]);

  const openConversation = async (item: AssistantConversation) => {
    if (typing.current || item.id === activeConversation.current) return;
    setLoadingConversation(true);
    setHistoryError(null);
    try {
      const rows = await assistantService.getMessages(item.id);
      activeConversation.current = item.id;
      setConversationId(item.id);
      setMessages(rows.map(asMessage));
    } catch (error) {
      setHistoryError(apiErrorMessage(error, 'Could not open this conversation.'));
    } finally {
      setLoadingConversation(false);
    }
  };

  const startNewConversation = () => {
    if (typing.current) return;
    activeConversation.current = undefined;
    setConversationId(undefined);
    setMessages([]);
    setInput('');
    setDeleteError(null);
    inputRef.current?.focus();
  };

  const deleteConversation = async (event: React.MouseEvent, item: AssistantConversation) => {
    event.stopPropagation();
    setDeleteError(null);
    try {
      await assistantService.deleteConversation(item.id);
      setConversations((current) => current.filter((conversation) => conversation.id !== item.id));
      if (activeConversation.current === item.id) startNewConversation();
    } catch (error) {
      setDeleteError(apiErrorMessage(error, 'Could not delete this conversation.'));
    }
  };

  return (
    <div className="page-content assistant-page">
      <header className="page-header"><p className="eyebrow">Agricultural guidance</p><h1 className="display-type">Field assistant</h1><p>Continue a saved chat or ask about your crop, field conditions, and analysis reports.</p></header>
      <div className="assistant-workspace">
        <aside className="assistant-history" aria-label="Previous conversations">
          <button className="button-primary assistant-new-chat" type="button" onClick={startNewConversation}><Plus size={16} /> New chat</button>
          <p className="eyebrow">Recent chats</p>
          {isLoadingChats ? <p className="assistant-history-empty">Loading chats…</p> : conversations.length === 0 ? <p className="assistant-history-empty">Your conversations will appear here.</p> : <ul>
            {conversations.map((item) => <li key={item.id}>
              <button type="button" className={`assistant-conversation ${conversationId === item.id ? 'is-active' : ''}`} onClick={() => void openConversation(item)} disabled={isTyping || loadingConversation}>
                <MessageCircle size={15} /><span title={item.title}>{item.title || 'New conversation'}</span>
              </button>
              <button type="button" className="assistant-delete-chat" aria-label={`Delete ${item.title || 'conversation'}`} title="Delete conversation" onClick={(event) => void deleteConversation(event, item)} disabled={isTyping}><Trash2 size={14} /></button>
            </li>)}
          </ul>}
          {historyError && <p className="assistant-history-error" role="status">{historyError}</p>}
          {deleteError && <p className="assistant-history-error" role="alert">{deleteError}</p>}
        </aside>

        <section className="assistant-panel" aria-label="Assistant conversation">
          <div className="assistant-topline"><div><Bot size={17} /><strong>AgriVision assistant</strong></div><span>{conversationId ? 'Saved conversation' : 'New conversation'}</span></div>
          <div ref={scrollRef} className="chat-log" role="log" aria-live="polite" aria-relevant="additions text" aria-busy={isTyping || loadingConversation}>
            {messages.length === 0 && !isTyping && <div className="assistant-welcome"><span className="loading-emblem"><Bot size={20} /></span><strong>What would you like to work through?</strong><p>Ask a question, or open a disease or crop report and send it here for follow-up.</p></div>}
            {messages.map((message) => <article key={message.id} className={`chat-message ${message.sender === 'assistant' ? 'ai' : 'user'}`}>
              <span className="chat-avatar" aria-hidden="true">{message.sender === 'user' ? <UserRound size={15} /> : <Bot size={15} />}</span>
              <div><div className="chat-bubble">{message.text}</div>{message.sources && message.sources.length > 0 && <div className="chat-sources" aria-label="Retrieved sources"><span>Sources</span><ul>{message.sources.map((source, index) => <li key={`${source.source ?? source.title}-${index}`}><strong>{source.title}</strong>{source.source && <small>{source.source}</small>}{typeof source.similarity === 'number' && <small>{Math.round(source.similarity * 100)}% match</small>}</li>)}</ul></div>}{message.retryPrompt && <button type="button" className="chat-retry" disabled={isTyping} onClick={() => void sendToAssistant(message.retryPrompt!, undefined, message.id)}><RotateCcw size={13} /> Retry</button>}<time className="chat-time">{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</time></div>
            </article>)}
            {(isTyping || loadingConversation) && <div className="assistant-pending" role="status"><Loader2 size={15} className="spin" /> {loadingConversation ? 'Opening conversation…' : 'Checking with the assistant…'}</div>}
          </div>
          <form onSubmit={handleSend} className="chat-compose">
            <label className="sr-only" htmlFor="assistant-message">Your question</label>
            <textarea ref={inputRef} id="assistant-message" className="field-input" value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask a question about your field…" rows={1} maxLength={2000} disabled={isTyping || loadingConversation} />
            <button className="button-primary" type="submit" disabled={!input.trim() || isTyping || loadingConversation} aria-label="Send question">{isTyping ? <Loader2 size={17} className="spin" /> : <Send size={17} />}</button>
          </form>
        </section>
      </div>
    </div>
  );
}
