'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2 } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: string;
              size?: string;
              width?: number;
              text?: string;
            }
          ) => void;
        };
      };
    };
  }
}

const DEFAULT_GOOGLE_CLIENT_ID = '1084713813406-rlqrcdcce4cm7qksqrqbbgs7pjpicv6r.apps.googleusercontent.com';

// Module-level guards so google.accounts.id.initialize() is only called once per session,
// avoiding GSI_LOGGER duplicate-initialize warnings and broken button/popup handlers.
let gsiInitializedClientId: string | null = null;
let activeCredentialHandler: ((credential: string) => void) | null = null;

// Renders Google's own "Sign in with Google" button (Google Identity Services).
// Falls back to project default client ID if NEXT_PUBLIC_GOOGLE_CLIENT_ID is omitted in deployment.
export default function GoogleSignInButton() {
  const buttonRef = useRef<HTMLDivElement>(null);
  const { setAuth } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID;

  const handleCredential = useCallback(
    async (credential: string) => {
      setError(null);
      setLoading(true);
      try {
        const res = await authApi.googleLogin({ idToken: credential });
        if (res.success && res.data) {
          setAuth(res.data);
          const redirectParam =
            typeof window !== 'undefined'
              ? new URLSearchParams(window.location.search).get('redirect')
              : null;
          if (res.data.role === 'ADMIN') {
            router.push('/admin');
          } else if (res.data.role === 'DOCTOR') {
            router.push('/doctor');
          } else if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
            router.push(redirectParam);
          } else {
            router.push('/');
          }
        } else {
          setError(res.message || 'Google sign-in failed.');
        }
      } catch (err: unknown) {
        console.error('Google sign-in failed', err);
        const axiosErr = err as { response?: { data?: { message?: string } }; code?: string; message?: string };
        const msg =
          axiosErr?.response?.data?.message ||
          (axiosErr?.code === 'ECONNABORTED'
            ? 'Server took too long to respond (cold start). Please try clicking Continue with Google again.'
            : axiosErr?.message || 'Google sign-in failed. Please try again.');
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    [router, setAuth]
  );

  useEffect(() => {
    activeCredentialHandler = handleCredential;
    return () => {
      if (activeCredentialHandler === handleCredential) {
        activeCredentialHandler = null;
      }
    };
  }, [handleCredential]);

  const initAndRender = useCallback(() => {
    if (!clientId || !window.google?.accounts?.id || !buttonRef.current) return;

    if (gsiInitializedClientId !== clientId) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response: { credential: string }) => {
          activeCredentialHandler?.(response.credential);
        },
      });
      gsiInitializedClientId = clientId;
    }

    if (buttonRef.current.childElementCount === 0) {
      const containerWidth = buttonRef.current.parentElement?.clientWidth || 320;
      const responsiveWidth = Math.min(320, Math.max(220, containerWidth));
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        width: responsiveWidth,
        text: 'continue_with',
      });
    }
  }, [clientId]);

  // Ensures the button renders on initial load, client-side navigation (/login <-> /register),
  // and Next.js Fast Refresh (HMR) even if the GSI script is already loaded or still loading.
  useEffect(() => {
    if (!clientId) return;

    if (window.google?.accounts?.id) {
      initAndRender();
      return;
    }

    let attempts = 0;
    const interval = setInterval(() => {
      attempts += 1;
      if (window.google?.accounts?.id) {
        initAndRender();
        clearInterval(interval);
      } else if (attempts >= 50) {
        clearInterval(interval);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [clientId, initAndRender]);

  if (!clientId) return null;

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={initAndRender}
      />
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">or</span>
        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
      </div>
      {error && (
        <div className="mb-3 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {loading && (
        <div className="mb-3 p-2.5 rounded-xl bg-[#fbf5f8] dark:bg-pink-950/40 border border-[#edd5e3] dark:border-pink-900/60 text-xs text-[#aa5588] dark:text-[#dd99bb] flex items-center justify-center gap-2">
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>Signing in with Google...</span>
        </div>
      )}
      <div className="w-full overflow-hidden flex justify-center min-h-[40px]">
        <div ref={buttonRef} />
      </div>
    </>
  );
}
