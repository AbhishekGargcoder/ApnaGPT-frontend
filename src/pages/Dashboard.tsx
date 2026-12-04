import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router';
import type { User } from '@supabase/supabase-js';
import { ArrowUpRight, Compass, Globe2, Sparkles } from 'lucide-react';
import { supabase, BACKEND_URL } from '../lib/supabase';
import { parseStreamedResponse, parseStoredMessage } from '../lib/parser';
import type { Conversation, Message, Source } from '../types';
import Sidebar from '../components/Sidebar';
import SearchInput from '../components/SearchInput';
import SourcesCard from '../components/SourcesCard';
import AnswerContent from '../components/AnswerContent';
import FollowUpSuggestions from '../components/FollowUpSuggestions';
import SearchingIndicator from '../components/SearchingIndicator';

interface DisplayMessage {
  query: string;
  answer: string;
  sources: Source[];
  followUps: string[];
  isStreaming: boolean; // isStreaming happened after searching
  isSearching: boolean; // LLM Model is working
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingUser, setIsCheckingUser] = useState(true);
  const [loadingConversationId, setLoadingConversationId] = useState<string | null>(null);
  const [isConversationsLoading, setIsConversationsLoading] = useState(false);
  const [conversationError, setConversationError] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom smoothly
  // It’s the usual “auto-scroll” trick in chat UIs.
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [displayMessages, scrollToBottom]);

  // Check auth state
  useEffect(() => {
    let isMounted = true;
    async function getInfo() {
      try {
        const { data } = await supabase.auth.getUser();
        if (isMounted && data.user) {
          setUser(data.user);
        }
      } finally {
        if (isMounted) {
          setIsCheckingUser(false);
        }
      }
    }
    void getInfo();
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch conversations when user is set
  const getJwt = useCallback(async (): Promise<string | null> => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || null;
  }, []);

  const fetchConversations = useCallback(async () => {
    setIsConversationsLoading(true);
    setConversationError(null);
    try {
      const jwt = await getJwt();
      if (!jwt) {
        setConversations([]);
        return;
      }
      const res = await fetch(`${BACKEND_URL}/conversations`, {
        headers: { 
          Authorization: `Bearer ${jwt}` 
        },
      });
      if (!res.ok) {
        throw new Error(`Could not load searches (${res.status})`);
      }
      const data = await res.json();
      setConversations(data.conversations || []);
    } catch (err) {
      console.error('Failed to fetch conversations:', err);
      setConversationError('Your searches could not be loaded.');
    } finally {
      setIsConversationsLoading(false);
    }
  }, [getJwt]);

  useEffect(() => {
    if (!user) return;
    // Fetch conversations after a short delay to avoid blocking the UI
    const timer = window.setTimeout(() => {
      void fetchConversations();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user, fetchConversations]);

  async function loadConversation(conversationId: string) {
    if (isLoading || loadingConversationId) return;
    setLoadingConversationId(conversationId);
    setActionError(null);
    try {
      const jwt = await getJwt();
      if (!jwt) {
        navigate('/auth');
        return;
      }
      const res = await fetch(`${BACKEND_URL}/conversation/${conversationId}`, {
        headers: { Authorization: `Bearer ${jwt}` },
      });
      if (!res.ok) {
        throw new Error(`Could not open search (${res.status})`);
      }
      const data = await res.json();
      if (!data.conversation) {
        throw new Error('Conversation was not found');
      }

      setActiveConversationId(conversationId);

      // Parse messages into display format: pair User + Assistant messages
      const msgs: Message[] = data.conversation.messages || [];
      const display: DisplayMessage[] = [];

      for (let i = 0; i < msgs.length; i++) {
        if (msgs[i].role === 'User') {
          const userMsg = msgs[i];
          const assistantMsg = msgs[i + 1]?.role === 'Model' ? msgs[i + 1] : null;

          if (assistantMsg) {
            const parsed = parseStoredMessage(assistantMsg.content);
            display.push({
              query: userMsg.content,
              answer: parsed.answer,
              sources: parsed.sources,
              followUps: parsed.followUps,
              isStreaming: false,
              isSearching: false,
            });
            i++; // Skip the assistant message
          } else {
            display.push({
              query: userMsg.content,
              answer: '',
              sources: [],
              followUps: [],
              isStreaming: false,
              isSearching: false,
            });
          }
        }
      }
      setDisplayMessages(display);
    } catch (err) {
      console.error('Failed to load conversation:', err);
      setActionError('This search could not be opened. Please try again.');
    } finally {
      setLoadingConversationId(null);
    }
  }

  async function handleNewSearch(query: string) {
    if (isLoading || loadingConversationId) return;
    setIsLoading(true);
    setActionError(null);

    try {
      const jwt = await getJwt();
      if (!jwt) {
        navigate('/auth');
        return;
      }

      const newMsg: DisplayMessage = {
        query,
        answer: '',
        sources: [],
        followUps: [],
        isStreaming: true,
        isSearching: true,
      };

      if (activeConversationId) {
        setDisplayMessages(prev => [...prev, newMsg]);
        await streamFollowUp(query, activeConversationId, jwt);
      } else {
        setDisplayMessages([newMsg]);
        await streamNewQuery(query, jwt);
      }
    } catch (err) {
      console.error('Could not start search:', err);
      setActionError('Your search could not be started. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }
  // this is the fresh conversation. therefore get conversationID FROM BE
  async function streamNewQuery(query: string, jwt: string) {
    try {
      const res = await fetch(`${BACKEND_URL}/apnaGPT_ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({ query }),
      });
      if (!res.ok) {
        throw new Error(`Search failed (${res.status})`);
      }
      // LLM RESPONSE :
      // <ANSWER>
      //     This is where the actual query should be answered
      // </ANSWER>
      // <SOURCES>
      // { title ="" ,url = ""}
      // { title ="" ,url = ""}
      // { title ="" ,url = ""}
      // { title ="" ,url = ""}
      // </SOURCES>
      // <FOLLOW_UPS>
      //     <question>first follow up question</question>
      //     <question>second follow up question</question>
      //     <question>third follow up question</question>
      // </FOLLOW_UPS>
      const convId = res.headers.get('X-Conversation-Id');
      if (convId) {
        setActiveConversationId(convId);
      }

      await processStream(res, 0); // write response to the UI

      // Refresh conversation list
      void fetchConversations();
    } catch (err) {
      console.error('Stream error:', err);
      setDisplayMessages(prev => {
        const updated = [...prev];
        updated[0] = { ...updated[0], isStreaming: false, isSearching: false, answer: 'An error occurred. Please try again.' };
        return updated;
      });
    }
  }

  async function streamFollowUp(query: string, conversationId: string, jwt: string) {
    try {
      const res = await fetch(`${BACKEND_URL}/apnaGPT_ask/follow_up`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({ query, conversationId }),
      });
      if (!res.ok) {
        throw new Error(`Follow-up search failed (${res.status})`);
      }

      await processStream(res, -1); // -1 means last message
    } catch (err) {
      console.error('Stream error:', err);
      setDisplayMessages(prev => {
        const updated = [...prev];
        const idx = updated.length - 1;
        updated[idx] = { ...updated[idx], isStreaming: false, isSearching: false, answer: 'An error occurred. Please try again.' };
        return updated;
      });
    }
  }
  // When you call an API that streams, the server doesn’t send everything at once via res.write(). It sends small pieces (“chunks”) over time. This function:
  // 1. Reads each chunk as it arrives
  // 2. Adds it to the text so far
  // 3. Parses that text into answer, sources, and followUps
  // 4. Updates React state so the UI shows the latest content
  async function processStream(res: Response, msgIndex: number) {
    const reader = res.body?.getReader(); //res.body is a stream. getReader() gives you a “reader” that lets you pull chunks out one at a time.
    if (!reader) {
      throw new Error('Search response did not contain a stream');
    }
    // Chunks arrive as raw bytes (Uint8Array), not text. The TextDecoder converts bytes into a string.
    const decoder = new TextDecoder();
    let fullText = '';

    // After first chunk arrives, mark searching as done
    let firstChunk = true;

    while (true) {
      const { done, value } = await reader.read(); // waits until the next chunk comes
      if (done) break;

      const chunk = decoder.decode(value, { stream: true }); //Turn bytes into text and append. { stream: true } tells the decoder “more data is coming,” so if a character (like an emoji) is split across two chunks, it waits for the rest instead of producing garbage.
      fullText += chunk;

      const parsed = parseStreamedResponse(fullText);

      setDisplayMessages(prev => {
        const updated = [...prev];
        const idx = msgIndex === -1 ? updated.length - 1 : msgIndex;
        if (idx >= 0 && idx < updated.length) {
          updated[idx] = {
            ...updated[idx],
            answer: parsed.answer,
            sources: parsed.sources,
            followUps: parsed.followUps,
            isStreaming: true,
            isSearching: firstChunk ? true : false,
          };
        }
        return updated;
      });

      if (firstChunk) {
        firstChunk = false;
        // Update to not searching after first content
        setDisplayMessages(prev => {
          const updated = [...prev];
          const idx = msgIndex === -1 ? updated.length - 1 : msgIndex;
          if (idx >= 0 && idx < updated.length) {
            updated[idx] = { ...updated[idx], isSearching: false };
          }
          return updated;
        });
      }
    }
    fullText += decoder.decode();

    // Mark streaming as done
    const finalParsed = parseStreamedResponse(fullText);
    setDisplayMessages(prev => {
      const updated = [...prev];
      const idx = msgIndex === -1 ? updated.length - 1 : msgIndex;
      if (idx >= 0 && idx < updated.length) {
        updated[idx] = {
          ...updated[idx],
          answer: finalParsed.answer,
          sources: finalParsed.sources,
          followUps: finalParsed.followUps,
          isStreaming: false,
          isSearching: false,
        };
      }
      return updated;
    });
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setActionError(null);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      navigate('/auth');
    } catch (err) {
      console.error('Sign out failed:', err);
      setActionError('Could not sign out. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  }

  function handleNewChat() {
    setActiveConversationId(null);
    setDisplayMessages([]);
  }

  function handleFollowUp(question: string) {
    handleNewSearch(question);
  }

  if (isCheckingUser) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-dark-bg">
        <div className="flex items-center gap-3 text-sm text-dark-text-secondary">
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent-teal" />
          Getting your workspace ready…
        </div>
      </main>
    );
  }

  // Not logged in - show login prompt
  if (!user) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-dark-bg px-5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(49,95,232,0.09),transparent_52%)]" />
        <div className="relative w-full max-w-md text-center">
          <div className="mb-6 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#373B42] shadow-lg shadow-black/10">
              <Globe2 size={30} className="text-white" />
            </div>
          </div>
          <p className="mb-2 text-sm font-semibold tracking-wide text-accent-teal">YOUR AI RESEARCH COMPANION</p>
          <h1 className="mb-3 text-3xl font-semibold tracking-tight text-dark-text">Curiosity, meet clarity.</h1>
          <p className="mb-7 text-sm leading-6 text-dark-text-secondary">Sign in to explore the web, get thoughtful answers, and keep your research in one place.</p>
          <button
            type="button"
            onClick={() => navigate('/auth')}
            className="app-button inline-flex items-center gap-2 rounded-xl bg-[#373B42] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/10 hover:bg-[#292D33]"
          >
            Sign in to ApnaGPT <ArrowUpRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  const isHomePage = displayMessages.length === 0;

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-dark-bg">
      <Sidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        onNewChat={handleNewChat}
        onSelectConversation={loadConversation}
        onLogout={handleLogout}
        userEmail={user.email || ''}
        isBusy={isLoading || loadingConversationId !== null || isLoggingOut}
        isLoggingOut={isLoggingOut}
        loadingConversationId={loadingConversationId}
        isConversationsLoading={isConversationsLoading}
        conversationError={conversationError}
        onRetryConversations={() => { void fetchConversations(); }}
      />

      {/* Main Content */}
      <main className="relative flex h-[100dvh] min-h-0 min-w-0 flex-1 flex-col">
        <header className="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-between border-b border-dark-border-subtle bg-dark-bg/85 px-5 backdrop-blur-md sm:px-8 lg:pl-8">
          <div className="pl-12 text-sm font-semibold tracking-tight text-dark-text lg:pl-0">
            Apna<span className="text-accent-teal">GPT</span>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-dark-border-subtle bg-dark-surface/70 px-3 py-1.5 text-[11px] text-dark-text-secondary">
            <Globe2 size={13} className="text-accent-teal" />
            Web search
          </div>
        </header>
        {actionError && (
          <div role="alert" className="absolute right-4 top-[4.75rem] z-20 max-w-sm rounded-xl border border-red-200 bg-white px-4 py-3 text-xs leading-5 text-red-700 shadow-lg shadow-slate-900/5 sm:right-6">
            {actionError}
          </div>
        )}
        {loadingConversationId ? (
          <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto" role="status" aria-live="polite">
            <div className="mx-auto max-w-[800px] space-y-8 px-4 pb-8 pt-24 sm:px-6">
              <div className="flex items-center gap-3 text-sm font-medium text-dark-text-secondary">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-dark-border border-t-accent-neutral" />
                Opening your research…
              </div>
              <div className="shimmer h-8 w-3/4 rounded-lg" />
              <div className="space-y-3 rounded-2xl border border-dark-border-subtle bg-white p-5">
                <div className="shimmer h-4 w-1/4 rounded-full" />
                <div className="shimmer h-3 w-full rounded-full" />
                <div className="shimmer h-3 w-11/12 rounded-full" />
                <div className="shimmer h-3 w-4/5 rounded-full" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="shimmer h-24 rounded-xl" />
                <div className="shimmer h-24 rounded-xl" />
              </div>
            </div>
          </div>
        ) : isHomePage ? (
          /* ========== HOME / HERO VIEW ========== */
          <div className="relative flex min-h-0 flex-1 flex-col items-center overflow-y-auto px-4 pb-8 pt-20 sm:px-8 sm:pb-10">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,rgba(55,59,66,0.035),transparent_48%)]" />
            <div className="my-auto w-full max-w-[720px]">
              <div className="relative mx-auto mb-8 flex max-w-2xl flex-col items-center text-center">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-dark-border bg-dark-surface px-3 py-1.5 text-[11px] font-medium text-dark-text-secondary">
                  <Sparkles size={13} /> Search smarter
                </div>
                <h1 className="text-balance text-3xl font-semibold leading-[1.2] tracking-[-0.04em] text-dark-text sm:text-5xl">
                  What are you <span className="animate-gradient-text">curious</span> about?
                </h1>
                <p className="mt-4 max-w-lg text-sm leading-6 text-dark-text-secondary sm:text-base">
                  Explore any question. Get a clear answer, grounded in sources from across the web.
                </p>
              </div>

              <SearchInput onSubmit={handleNewSearch} disabled={isLoading} loading={isLoading} variant="hero" />

              <div className="relative mt-8">
                <div className="mb-3 flex items-center justify-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-dark-text-muted">
                  <Compass size={13} /> Try asking
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {[
                    { label: 'Understand a big idea', query: 'Explain quantum computing in simple terms' },
                    { label: 'Explore a topic', query: 'What are the most exciting recent discoveries in space?' },
                    { label: 'Make a decision', query: 'What should I consider when choosing a programming language?' },
                    { label: 'Learn something new', query: 'How does the internet work, from request to response?' },
                  ].map(({ label, query }) => (
                    <button
                      type="button"
                      key={query}
                      onClick={() => handleNewSearch(query)}
                      disabled={isLoading}
                      className="app-button group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-dark-border-subtle bg-white/75 px-4 py-3 text-left shadow-sm shadow-slate-900/[0.02] hover:border-dark-border-hover hover:bg-white hover:shadow-md disabled:opacity-50"
                    >
                      <span className="min-w-0">
                        <span className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-dark-text-muted">{label}</span>
                        <span className="block text-xs leading-5 text-dark-text-secondary transition group-hover:text-dark-text">{query}</span>
                      </span>
                      <ArrowUpRight size={15} className="shrink-0 text-dark-text-muted transition group-hover:text-dark-text" />
                    </button>
                  ))}
                </div>
              </div>
              <p className="relative mt-8 text-center text-[11px] text-dark-text-muted">
                AI can make mistakes. Check the sources for important information.
              </p>
            </div>
          </div>
        ) : (
          /* ========== CONVERSATION VIEW ========== */
          <>
            <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto">
              <div className="mx-auto max-w-[800px] space-y-10 px-4 pb-8 pt-20 sm:px-6 sm:pt-24">
                {displayMessages.map((msg, idx) => (
                  <div key={idx} className="space-y-6">
                    {/* User Query */}
                    <div className="animate-fade-in-up">
                      <h2 className="border-l-2 border-accent-teal pl-4 text-xl font-medium leading-snug text-dark-text sm:text-2xl">
                        {msg.query}
                      </h2>
                    </div>

                    {/* Searching indicator */}
                    {msg.isSearching && <SearchingIndicator />}

                    {/* Answer */}
                    {!msg.isSearching && msg.answer && (
                      <AnswerContent content={msg.answer} isStreaming={msg.isStreaming} />
                    )}

                    {/* Follow-ups */}
                    {!msg.isStreaming && msg.followUps.length > 0 && (
                      <FollowUpSuggestions questions={msg.followUps} onSelect={handleFollowUp} />
                    )}
                    {/* Sources */}
                    {!msg.isSearching && msg.sources.length > 0 && (
                      <SourcesCard sources={msg.sources} />
                    )}

                    {/* Divider between messages */}
                    {/* {idx < displayMessages.length - 1 && (
                      <div className="border-t border-dark-border-subtle pt-4" ></div>
                    )} */}
                  </div>
                ))}
                <div ref={messagesEndRef} />  {/* invisible marker at the bottom */}
              </div>
            </div>

            {/* Bottom Input Bar */}
            <div className="shrink-0 border-t border-dark-border-subtle bg-dark-bg/90 px-4 py-3 backdrop-blur-sm sm:px-6 sm:py-4">
              <div className="max-w-[800px] mx-auto">
                <SearchInput
                  onSubmit={handleNewSearch}
                  disabled={isLoading}
                  loading={isLoading}
                  placeholder="Ask a follow-up..."
                  variant="inline"
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}