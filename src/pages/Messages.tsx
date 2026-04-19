import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  MessageCircle, Send, ArrowLeft, Search, User,
  Check, CheckCheck, Inbox
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Conversation, Message, Profile } from '../types/database';

type ConversationWithParticipant = Conversation & {
  other: Profile;
  lastMessage?: Message;
  unreadCount: number;
};

function formatTime(ts: string) {
  const d = new Date(ts);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Вчора';
  if (diffDays < 7) return d.toLocaleDateString('uk-UA', { weekday: 'short' });
  return d.toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' });
}

export default function Messages() {
  const { conversationId } = useParams<{ conversationId?: string }>();
  const navigate = useNavigate();
  const { user, profile, refreshUnread } = useAuth();

  const [conversations, setConversations] = useState<ConversationWithParticipant[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeConv, setActiveConv] = useState<ConversationWithParticipant | null>(null);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [search, setSearch] = useState('');
  const [showAllMessages, setShowAllMessages] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const activeConvIdRef = useRef<string | undefined>(conversationId);

  activeConvIdRef.current = conversationId;

  const loadConversations = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('conversations')
        .select('*')
        .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
        .order('last_message_at', { ascending: false });

      if (!data) return;

      const enriched: ConversationWithParticipant[] = await Promise.all(
        data.map(async (conv) => {
          const otherId = conv.participant_1_id === user.id ? conv.participant_2_id : conv.participant_1_id;
          const [profileRes, lastMsgRes, unreadRes] = await Promise.all([
            supabase.from('profiles').select('*').eq('id', otherId).maybeSingle(),
            supabase
              .from('messages')
              .select('*')
              .eq('conversation_id', conv.id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from('messages')
              .select('*', { count: 'exact', head: true })
              .eq('conversation_id', conv.id)
              .eq('is_read', false)
              .neq('sender_id', user.id),
          ]);
          return {
            ...conv,
            other: profileRes.data as Profile,
            lastMessage: lastMsgRes.data ?? undefined,
            unreadCount: unreadRes.count ?? 0,
          };
        })
      );
      setConversations(enriched);

      if (activeConvIdRef.current) {
        const found = enriched.find((c) => c.id === activeConvIdRef.current);
        if (found) setActiveConv(found);
      }
    } finally {
      setLoadingConvs(false);
    }
  }, [user]);

  const markAsRead = useCallback(async (convId: string) => {
    if (!user) return;
    await supabase
      .from('messages')
      .update({ is_read: true })
      .eq('conversation_id', convId)
      .eq('is_read', false)
      .neq('sender_id', user.id);
    refreshUnread();
    setConversations((prev) =>
      prev.map((c) => c.id === convId ? { ...c, unreadCount: 0 } : c)
    );
  }, [user, refreshUnread]);

  const loadMessages = useCallback(async (convId: string) => {
    setLoadingMsgs(true);
    try {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', convId)
        .order('created_at', { ascending: true });
      setMessages(data ?? []);
      await markAsRead(convId);
    } finally {
      setLoadingMsgs(false);
    }
  }, [user, markAsRead]);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    loadConversations();
  }, [user]);

  useEffect(() => {
    if (!conversationId) {
      setActiveConv(null);
      setMessages([]);
      return;
    }
    setShowAllMessages(false);
    const found = conversations.find((c) => c.id === conversationId);
    if (found) {
      setActiveConv(found);
      loadMessages(conversationId);
    } else if (!loadingConvs && conversations.length > 0) {
      navigate('/messages');
    }
  }, [conversationId, conversations.map((c) => c.id).join(',')]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel('convs_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => { loadConversations(); }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        () => { loadConversations(); }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, loadConversations]);

  useEffect(() => {
    if (!conversationId || !user) return;
    const channel = supabase
      .channel(`conv_msgs_${conversationId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        async (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => {
            if (prev.find((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
          if (newMsg.sender_id !== user.id) {
            await supabase
              .from('messages')
              .update({ is_read: true })
              .eq('id', newMsg.id);
            refreshUnread();
            setConversations((prev) =>
              prev.map((c) => c.id === conversationId ? { ...c, unreadCount: 0 } : c)
            );
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          setMessages((prev) =>
            prev.map((m) => m.id === (payload.new as Message).id ? (payload.new as Message) : m)
          );
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [conversationId, user]);

  const loadedMsgCount = useRef(0);
  useEffect(() => {
    loadedMsgCount.current = 0;
  }, [conversationId]);
  useEffect(() => {
    if (loadingMsgs) return;
    if (loadedMsgCount.current === 0) {
      loadedMsgCount.current = messages.length;
      return;
    }
    if (messages.length > loadedMsgCount.current) {
      loadedMsgCount.current = messages.length;
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loadingMsgs]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !conversationId || !user || sending) return;
    setSending(true);
    const msgText = text.trim();
    setText('');
    try {
      await supabase.from('messages').insert({
        conversation_id: conversationId,
        sender_id: user.id,
        text: msgText,
      });
      await supabase
        .from('conversations')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', conversationId);
    } finally {
      setSending(false);
    }
  };

  const handleSelectConv = (conv: ConversationWithParticipant) => {
    setShowAllMessages(false);
    navigate(`/messages/${conv.id}`);
  };

  const handleBack = () => {
    setActiveConv(null);
    setMessages([]);
    navigate('/messages');
  };

  if (!user) return null;

  const filteredConvs = conversations.filter((c) =>
    !search || c.other?.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  const totalUnread = conversations.reduce((sum, c) => sum + c.unreadCount, 0);

  const showList = !conversationId;
  const showChat = !!conversationId;

  const visibleMessages = showAllMessages ? messages : messages.slice(-3);
  const hasMore = messages.length > 3 && !showAllMessages;

  return (
    <div className="h-screen bg-[#070b14] flex flex-col overflow-hidden">
<div className="flex-1 flex max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 gap-5 min-h-0">

        <div className={`flex flex-col w-full sm:w-80 flex-shrink-0 min-h-0 ${showList ? 'flex' : 'hidden sm:flex'}`}>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Inbox className="w-5 h-5 text-sky-400" />
              <h1 className="text-xl font-bold text-white" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Повідомлення
              </h1>
            </div>
            {totalUnread > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-500/30 text-sky-400 text-xs font-bold">
                {totalUnread}
              </span>
            )}
          </div>

          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Пошук..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white/5 border border-sky-500/20 rounded-lg text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/40 text-sm transition-all"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-1">
            {loadingConvs ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
              </div>
            ) : filteredConvs.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <MessageCircle className="w-6 h-6 text-slate-600" />
                </div>
                <p className="text-slate-500 text-sm">Немає розмов</p>
                <p className="text-slate-600 text-xs mt-1">Перейдіть до профілю виконавця, щоб розпочати</p>
              </div>
            ) : (
              filteredConvs.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => handleSelectConv(conv)}
                  className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-all ${
                    activeConv?.id === conv.id
                      ? 'bg-sky-500/15 border border-sky-500/30'
                      : 'hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    {conv.other?.avatar_url ? (
                      <img src={conv.other.avatar_url} alt={conv.other.full_name} className="w-10 h-10 rounded-xl object-cover" />
                    ) : (
                      <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-xl flex items-center justify-center text-white text-sm font-bold">
                        {conv.other?.full_name?.charAt(0) ?? '?'}
                      </div>
                    )}
                    {conv.unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-sky-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {conv.unreadCount > 9 ? '9+' : conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className={`text-sm font-semibold truncate ${conv.unreadCount > 0 ? 'text-white' : 'text-slate-300'}`}>
                        {conv.other?.full_name ?? 'Невідомий'}
                      </span>
                      {conv.lastMessage && (
                        <span className="text-xs text-slate-600 flex-shrink-0 ml-2">
                          {formatTime(conv.lastMessage.created_at)}
                        </span>
                      )}
                    </div>
                    {conv.lastMessage && (
                      <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-slate-300' : 'text-slate-500'}`}>
                        {conv.lastMessage.sender_id === user.id ? 'Ви: ' : ''}
                        {conv.lastMessage.text}
                      </p>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className={`flex-1 flex flex-col min-h-0 justify-center ${!showChat ? 'hidden sm:flex' : 'flex'}`}>
          {!activeConv ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 bg-sky-500/10 border border-sky-500/20 rounded-3xl flex items-center justify-center mb-5">
                <MessageCircle className="w-10 h-10 text-sky-500/50" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
                Виберіть розмову
              </h2>
              <p className="text-slate-500 text-sm max-w-xs">
                Оберіть розмову зі списку або перейдіть до профілю виконавця, щоб розпочати нову
              </p>
              <Link
                to="/executors"
                className="mt-5 inline-flex items-center gap-2 btn-tech-primary px-6 py-2.5 rounded-xl text-sm font-semibold"
              >
                <User className="w-4 h-4" />
                До виконавців
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 p-4 border-b border-sky-500/15 bg-[#0a1020]/50 rounded-t-2xl">
                <button
                  onClick={handleBack}
                  className="sm:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-all"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                {activeConv.other?.avatar_url ? (
                  <img src={activeConv.other.avatar_url} alt={activeConv.other.full_name} className="w-10 h-10 rounded-xl object-cover" />
                ) : (
                  <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-cyan-400 rounded-xl flex items-center justify-center text-white text-sm font-bold">
                    {activeConv.other?.full_name?.charAt(0) ?? '?'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/performer/${activeConv.other?.id}`}
                    className="text-white font-semibold hover:text-sky-300 transition-colors truncate block"
                  >
                    {activeConv.other?.full_name ?? 'Невідомий'}
                  </Link>
                  {activeConv.other?.city && (
                    <span className="text-xs text-slate-500">{activeConv.other.city}</span>
                  )}
                </div>
              </div>

              <div className="overflow-y-auto p-4 space-y-3">
                {loadingMsgs ? (
                  <div className="flex justify-center py-8">
                    <div className="w-6 h-6 border-2 border-sky-500/30 border-t-sky-400 rounded-full animate-spin" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-slate-500 text-sm">Поки що немає повідомлень</p>
                    <p className="text-slate-600 text-xs mt-1">Напишіть перше повідомлення</p>
                  </div>
                ) : (
                  <>
                    {hasMore && (
                      <div className="flex justify-center pb-2">
                        <button
                          onClick={() => setShowAllMessages(true)}
                          className="text-xs text-sky-400 hover:text-sky-300 border border-sky-500/25 hover:border-sky-500/50 bg-sky-500/5 hover:bg-sky-500/10 px-4 py-1.5 rounded-full transition-all"
                        >
                          Показати всі повідомлення ({messages.length})
                        </button>
                      </div>
                    )}
                    {visibleMessages.map((msg) => {
                      const isMine = msg.sender_id === user.id;
                      return (
                        <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                          {!isMine && (
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mr-2 mt-1">
                              {activeConv.other?.full_name?.charAt(0) ?? '?'}
                            </div>
                          )}
                          <div className={`max-w-[75vw] sm:max-w-md lg:max-w-lg ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                            <div
                              className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                                isMine
                                  ? 'bg-gradient-to-br from-sky-500 to-cyan-500 text-white rounded-br-sm shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                                  : 'bg-white/8 border border-sky-500/15 text-slate-200 rounded-bl-sm'
                              }`}
                            >
                              {msg.text}
                            </div>
                            <div className={`flex items-center gap-1 text-xs text-slate-600 ${isMine ? 'flex-row-reverse' : ''}`}>
                              <span>{formatTime(msg.created_at)}</span>
                              {isMine && (
                                msg.is_read
                                  ? <CheckCheck className="w-3 h-3 text-sky-400" />
                                  : <Check className="w-3 h-3" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-sky-500/15 flex gap-3 items-end">
                <div className="flex-1 relative">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e);
                      }
                    }}
                    placeholder="Написати повідомлення..."
                    rows={1}
                    className="w-full px-4 py-2.5 bg-white/5 border border-sky-500/20 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/30 text-sm resize-none transition-all"
                    style={{ maxHeight: 120 }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-sky-500 to-cyan-500 text-white rounded-xl flex items-center justify-center hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(56,189,248,0.2)]"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
