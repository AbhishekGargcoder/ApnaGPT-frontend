import { useCallback, useEffect, useState } from 'react';
import { FiPlus, FiMessageSquare, FiLogOut, FiMenu, FiX, FiSearch, FiGlobe, FiLoader, FiRefreshCw } from 'react-icons/fi';
import type { Conversation } from '../types';
import { BACKEND_URL, supabase } from '../lib/supabase';

interface SidebarProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onLogout: () => void;
  userEmail: string;
  isBusy: boolean;
  isLoggingOut: boolean;
  loadingConversationId: string | null;
  isConversationsLoading: boolean;
  conversationError: string | null;
  onRetryConversations: () => void;
}

export default function Sidebar({
  conversations,
  activeConversationId,
  onNewChat,
  onSelectConversation,
  onLogout,
  userEmail,
  isBusy,
  isLoggingOut,
  loadingConversationId,
  isConversationsLoading,
  conversationError,
  onRetryConversations,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!collapsed) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCollapsed(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [collapsed]);

  const filteredConversations = searchTerm
    ? conversations.filter(c =>
        (c.title || '').toLowerCase().includes(searchTerm.toLowerCase())
      )
    : conversations;

  const userInitial = userEmail?.[0]?.toUpperCase() || 'U';
  const getJwt = useCallback(async (): Promise<string | null> => {
      const { data: { session } } = await supabase.auth.getSession();
      return session?.access_token || null;
    }, []);

  return (
    <>
      {/* Mobile toggle */}
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="app-button fixed left-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-xl border border-dark-border bg-white
          text-dark-text-secondary hover:text-dark-text hover:bg-dark-surface-hover
          lg:hidden"
        aria-label={collapsed ? 'Close navigation' : 'Open navigation'}
        aria-expanded={collapsed}
        aria-controls="apnagpt-sidebar"
      >
        {collapsed ? <FiX size={18} /> : <FiMenu size={18} />}
      </button>
      
      {/* Overlay for mobile */}
      {collapsed && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-30 cursor-default bg-slate-950/20 backdrop-blur-[2px] lg:hidden"
          onClick={() => setCollapsed(false)}
        ></button>
      )}

      {/* Sidebar */}
      <aside
        id="apnagpt-sidebar"
        className={`fixed z-40 h-[100dvh] w-[min(88vw,300px)] bg-sidebar-bg
          border-r border-dark-border
          flex flex-col
          transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]
          lg:relative lg:w-[272px]
          ${collapsed ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* ── Header: New Chat Button ── */}
        <div className="border-b border-dark-border-subtle p-4 pb-4">
          <div className="mb-5 flex items-center gap-3 px-1">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#373B42] shadow-md shadow-black/10">
              <FiGlobe size={18} className="text-white" />
            </div>
          <div>
              <div className="text-sm font-semibold tracking-tight text-dark-text">ApnaGPT</div>
              <div className="mt-0.5 text-[10px] text-dark-text-muted">Your AI research space</div>
          </div>
        </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => {
              onNewChat();
              setCollapsed(false);
            }}
            className="app-button w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5
              bg-dark-surface
              border border-dark-border
              text-dark-text-secondary hover:text-dark-text
              hover:bg-dark-surface-hover
              hover:border-dark-border-hover
              text-sm font-medium cursor-pointer
              group"
          >
            <div className="w-6 h-6 rounded-lg bg-[#373B42]
              flex items-center justify-center
              group-hover:shadow-[0_0_12px_rgba(49,95,232,0.24)]
              transition-shadow duration-200">
              <FiPlus size={13} className="text-white" strokeWidth={2.5} />
            </div>
            <span>New search</span>
          </button>
        </div>

        {/* ── Search Filter ── */}
        {conversations.length > 1 && (
          <div className="px-3 pb-2">
            <div className="relative">
              <FiSearch size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-text-muted" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search threads..."
                aria-label="Search conversations"
                className="w-full bg-dark-surface border border-dark-border-subtle rounded-lg
                  pl-8 pr-3 py-1.5 text-xs text-dark-text placeholder:text-dark-text-muted
                  outline-none focus:border-dark-border-hover
                  transition-colors duration-200"
              />
            </div>
          </div>
        )}

        {/* ── Conversations List ── */}
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {isConversationsLoading && conversations.length === 0 && (
            <div className="space-y-2 px-2.5 pt-5" role="status" aria-label="Loading conversations">
              <div className="shimmer h-3 w-24 rounded-full" />
              <div className="shimmer h-9 rounded-lg" />
              <div className="shimmer h-9 rounded-lg" />
              <div className="shimmer h-9 rounded-lg" />
            </div>
          )}
          {conversationError && (
            <div className="mx-2.5 mt-5 rounded-xl border border-red-200 bg-red-50 p-3">
              <p className="text-xs leading-5 text-red-700">{conversationError}</p>
              <button
                type="button"
                onClick={onRetryConversations}
                className="app-button mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                <FiRefreshCw size={12} /> Try again
              </button>
            </div>
          )}
          {!isConversationsLoading && !conversationError && filteredConversations.length > 0 && (
            <div className="px-2.5 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-dark-text-muted">
              Your threads
            </div>
          )}
          <div className="space-y-0.5">
            {filteredConversations.map((conv) => {
              const isActive = activeConversationId === conv.id;
              return (
                <div key={conv.id} className="group relative">
                  <button
                    type="button"
                    disabled={isBusy || loadingConversationId !== null}
                    onClick={() => {
                      void onSelectConversation(conv.id);
                      setCollapsed(false);
                    }}
                    className={`
                      app-button flex min-h-11 w-full items-center gap-2.5 rounded-xl border py-2.5 pl-3 pr-12 text-left text-[13px] transition-all duration-150 disabled:cursor-wait
                      ${
                        isActive
                          ? 'border-dark-border-subtle bg-sidebar-active text-dark-text'
                          : 'border-transparent text-dark-text-secondary hover:bg-sidebar-hover hover:text-dark-text'
                      }
                    `}
                    title={conv.title || 'Untitled'}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    {loadingConversationId === conv.id
                      ? isActive && (
                        <FiLoader size={14} className="shrink-0 animate-spin text-accent-neutral" />
                      )
                      : <FiMessageSquare
                        size={14}
                        className={`shrink-0 transition-all duration-150 ${isActive
                            ? 'bg-dark-surface-active text-accent-neutral group-hover:bg-dark-surface-active group-hover:text-accent-neutral'
                            : 'bg-transparent text-dark-text-muted group-hover:text-dark-text-tertiary'
                          }`}
                      />}
                    <span className="truncate">{loadingConversationId === conv.id ? 'Opening…' : conv.title || 'Untitled'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || loadingConversationId !== null}
                    onClick={async (e) => {
                      e.stopPropagation();
                      const jwt = await getJwt();
                      if (!jwt) {
                        console.error('No JWT found for deleting conversation');
                        return;
                      }
                      await fetch(`${BACKEND_URL}/conversation/${conv.id}`, {
                        method: 'DELETE',
                        headers: { Authorization: `Bearer ${jwt}` },
                      });
                      onRetryConversations();
                      onNewChat();
                    }}
                    className="app-button absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-dark-text-muted hover:bg-red-50 hover:text-red-500 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                    aria-label={`Delete ${conv.title || 'untitled conversation'}`}
                  >
                    <FiX size={14} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Empty state */}
          {!isConversationsLoading && !conversationError && filteredConversations.length === 0 && conversations.length > 0 && (
            <div className="px-3 py-6 text-center">
              <p className="text-xs text-dark-text-muted">No matching threads</p>
            </div>
          )}
          {!isConversationsLoading && !conversationError && conversations.length === 0 && (
            <div className="px-3 py-8 text-center">
              <div className="w-10 h-10 rounded-xl bg-dark-surface border border-dark-border-subtle
                flex items-center justify-center mx-auto mb-3">
                <FiMessageSquare size={18} className="text-dark-text-muted" />
              </div>
              <p className="text-xs text-dark-text-muted leading-relaxed">
                Your recent searches will show up here.
              </p>
            </div>
          )}
        </div>

        {/* ── User Section ── */}
        <div className="p-3 border-t border-dark-border">
          <div className="flex items-center gap-2.5 px-2 mb-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#373B42]
              flex items-center justify-center text-xs font-bold text-white shadow-md shadow-black/10">
              {userInitial}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs text-dark-text-secondary truncate block font-medium">
                {userEmail}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={onLogout}
            className="app-button w-full min-h-11 flex items-center gap-2.5 rounded-xl px-3 py-2
              text-dark-text-muted hover:text-red-400 hover:bg-red-500/5
              text-[13px] cursor-pointer
              border border-transparent hover:border-red-500/10"
          >
            {isLoggingOut
              ? <FiLoader size={14} className="animate-spin" />
              : <FiLogOut size={14} />}
            <span>{isLoggingOut ? 'Signing out…' : 'Log out'}</span>
          </button>
        </div>
      </aside>
    </>
  );
}
