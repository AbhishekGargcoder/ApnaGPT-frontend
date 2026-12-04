import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ArrowRight, BookOpenCheck, Globe2, ShieldCheck, Sparkles } from 'lucide-react';
import { FcGoogle } from 'react-icons/fc';
import { FiGithub } from 'react-icons/fi';
import { supabase } from '../lib/supabase';

type Provider = 'google' | 'github';

export default function Auth() {
  const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  async function login(provider: Provider) {
    setLoadingProvider(provider);
    setAuthError(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) setAuthError(error.message);
    } catch {
      setAuthError('We could not start sign in. Please try again.');
    } finally {
      setLoadingProvider(null);
    }
  }

  return (
    <main className="relative min-h-[100svh] overflow-x-hidden bg-[#F5F6F7] px-3 py-3 sm:px-6 sm:py-8 lg:grid lg:place-items-center">

      <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[24px] border border-[#E5E6E8] bg-white shadow-[0_24px_70px_rgba(35,38,43,0.09)] sm:rounded-[28px] sm:shadow-[0_32px_100px_rgba(35,38,43,0.09)]">
        <div className="grid lg:min-h-[min(760px,calc(100svh-4rem))] lg:grid-cols-[1.05fr_0.95fr]">
          <section className="relative overflow-hidden bg-[#F6F6F7] px-5 pb-3 pt-5 sm:px-8 sm:pb-5 sm:pt-8 lg:flex lg:flex-col lg:justify-between lg:p-12">
            <Link to="/" className="relative inline-flex w-fit items-center gap-3 rounded-lg text-[#24262B]">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#373B42] text-white shadow-md shadow-black/10">
                <Globe2 size={20} />
              </span>
              <span className="text-[17px] font-semibold tracking-tight">ApnaGPT</span>
            </Link>
            <p className="relative mt-3 text-xs font-medium text-[#747982] lg:hidden">
              Thoughtful answers, grounded in the web
            </p>

            <div className="relative my-12 hidden max-w-lg lg:my-0 lg:block">
              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E2E4E7] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#525861]">
                <Sparkles size={14} /> Thoughtful answers, grounded in the web
              </span>
              <h1 className="text-balance text-4xl font-semibold leading-[1.12] tracking-[-0.045em] text-[#24262B] sm:text-5xl">
                Find clarity in a world of information.
              </h1>
              <p className="mt-5 max-w-md text-[15px] leading-7 text-[#60656D]">
                Ask naturally. ApnaGPT brings together useful sources and a clear answer, so you can spend less time searching and more time understanding.
              </p>

              <div className="mt-9 grid max-w-md gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E5E6E8] bg-white/85 p-4">
                  <Globe2 size={18} className="text-[#525861]" />
                  <p className="mt-3 text-sm font-semibold text-[#30343B]">Explore the web</p>
                  <p className="mt-1 text-xs leading-5 text-[#747982]">Discover relevant perspectives and sources.</p>
                </div>
                <div className="rounded-2xl border border-[#E5E6E8] bg-white/85 p-4">
                  <BookOpenCheck size={18} className="text-[#16756F]" />
                  <p className="mt-3 text-sm font-semibold text-[#30343B]">Keep your research</p>
                  <p className="mt-1 text-xs leading-5 text-[#747982]">Return to your conversations whenever you need.</p>
                </div>
              </div>
            </div>

            <p className="relative hidden text-xs text-[#898D94] lg:block">A clearer way to search, learn, and think.</p>
          </section>

          <section className="flex items-center justify-center px-5 pb-7 pt-6 sm:px-10 sm:py-10 lg:p-14">
            <div className="w-full max-w-sm">
              <div className="mb-6 sm:mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#525861]">Welcome to ApnaGPT</p>
                <h2 className="mt-2 text-[1.7rem] font-semibold tracking-[-0.04em] text-[#24262B] sm:text-3xl">Sign in to continue</h2>
                <p className="mt-2 text-sm leading-6 text-[#747982]">
                  Your research space is waiting. Choose a provider to securely sign in.
                </p>
              </div>

              <div className="space-y-3.5">
                <button
                  type="button"
                  onClick={() => void login('google')}
                  disabled={loadingProvider !== null}
                  aria-busy={loadingProvider === 'google'}
                  className="app-button group flex min-h-14 w-full items-center gap-3 rounded-2xl border border-[#DDE0E3] bg-white px-4 text-left text-sm font-semibold text-[#30343B] shadow-[0_2px_8px_rgba(35,38,43,0.04)] hover:border-[#C7CACE] hover:bg-[#FAFAFA] hover:shadow-[0_10px_24px_rgba(35,38,43,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#525861] disabled:cursor-not-allowed disabled:opacity-60 sm:px-5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E7E8EA] bg-white">
                    {loadingProvider === 'google' ? (
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#DDE0E3] border-t-[#525861]" />
                    ) : <FcGoogle size={19} />}
                  </span>
                  <span className="flex-1">Continue with Google</span>
                  <ArrowRight size={16} className="text-[#92969D] transition-transform group-hover:translate-x-0.5 group-hover:text-[#525861]" />
                </button>
                <button
                  type="button"
                  onClick={() => void login('github')}
                  disabled={loadingProvider !== null}
                  aria-busy={loadingProvider === 'github'}
                  className="app-button group flex min-h-14 w-full items-center gap-3 rounded-2xl border border-[#30343B] bg-[#30343B] px-4 text-left text-sm font-semibold text-white shadow-[0_4px_12px_rgba(35,38,43,0.12)] hover:border-[#42474F] hover:bg-[#42474F] hover:shadow-[0_10px_24px_rgba(35,38,43,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#525861] disabled:cursor-not-allowed disabled:opacity-60 sm:px-5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10">
                    {loadingProvider === 'github' ? (
                      <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : <FiGithub size={19} />}
                  </span>
                  <span className="flex-1">Continue with GitHub</span>
                  <ArrowRight size={16} className="text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
                </button>
              </div>

              {authError && (
                <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {authError}
                </p>
              )}

              <div className="my-7 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#E7E8EA]" />
                <span className="text-[11px] text-[#92969D]">PRIVATE BY DEFAULT</span>
                <span className="h-px flex-1 bg-[#E7E8EA]" />
              </div>

              <div className="flex items-start gap-3 rounded-xl bg-[#F5F6F7] p-4">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-[#16756F]" />
                <p className="text-xs leading-5 text-[#747982]">
                  Your account keeps your conversation history in sync. Sign-in is securely handled by your chosen provider.
                </p>
              </div>

              <p className="mt-7 text-center text-xs leading-5 text-[#92969D]">
                By continuing, you agree to use ApnaGPT responsibly.
              </p>
              <Link to="/" className="app-button mx-auto mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-transparent px-4 text-xs font-semibold text-[#747982] hover:border-[#E5E6E8] hover:bg-[#F5F6F7] hover:text-[#525861]">
                <ArrowLeft size={14} /> Back to search
              </Link>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
