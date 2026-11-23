'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import MaintenanceScreen from '@/components/MaintenanceScreen';
import { settingsApi } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const RECHECK_INTERVAL_MS = 60000;
const STORAGE_MAINTENANCE_KEY = 'mundulcare_maintenance_status';

// Login/account-recovery routes must stay reachable during maintenance -
// otherwise an admin has no way to sign in and turn maintenance mode back off.
const ALWAYS_ALLOWED_PATHS = ['/login', '/forgot-password', '/reset-password', '/verify-email'];

export default function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const [status, setStatus] = useState<{ enabled: boolean; message: string } | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = sessionStorage.getItem(STORAGE_MAINTENANCE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && typeof parsed.enabled === 'boolean') return parsed;
        }
      } catch {}
    }
    return null;
  });

  useEffect(() => {
    let cancelled = false;

    const check = () => {
      settingsApi
        .getMaintenanceStatus()
        .then((res) => {
          if (!cancelled && res.success && res.data) {
            setStatus(res.data);
            try {
              sessionStorage.setItem(STORAGE_MAINTENANCE_KEY, JSON.stringify(res.data));
            } catch {}
          }
        })
        .catch(() => {
          // If the status check itself fails, don't block the app - fail open
        });
    };

    check();
    const interval = setInterval(check, RECHECK_INTERVAL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const isAdmin = user?.role === 'ADMIN';
  const isAlwaysAllowedRoute = ALWAYS_ALLOWED_PATHS.some((path) => pathname?.startsWith(path));

  // Admin and recovery routes can always proceed
  if (isAdmin || isAlwaysAllowedRoute) {
    return <>{children}</>;
  }

  // Only swap to the maintenance screen if maintenance mode is actively enabled
  if (status?.enabled) {
    return <MaintenanceScreen message={status.message} />;
  }

  // Never block initial render with null — always fail open and render immediately
  return <>{children}</>;
}
