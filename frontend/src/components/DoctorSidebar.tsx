'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  FileText,
  Pill,
  Clock,
  Bell,
  UserCircle,
  Settings,
  LogOut,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function DoctorSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleToggle = () => setMobileOpen((prev) => !prev);
    window.addEventListener('mundulcare:toggle-doctor-sidebar', handleToggle);
    return () => window.removeEventListener('mundulcare:toggle-doctor-sidebar', handleToggle);
  }, []);

  const navItems = [
    { name: 'Dashboard', href: '/doctor', icon: LayoutDashboard },
    { name: 'My Appointments', href: '/doctor/appointments', icon: CalendarCheck },
    { name: 'My Patients', href: '/doctor/patients', icon: Users },
    { name: 'Medical Records', href: '/doctor/records', icon: FileText },
    { name: 'Prescriptions', href: '/doctor/prescriptions', icon: Pill },
    { name: 'My Schedule', href: '/doctor/schedule', icon: Clock },
    { name: 'Notifications', href: '/doctor/notifications', icon: Bell },
    { name: 'My Profile', href: '/doctor/profile', icon: UserCircle },
    { name: 'Settings', href: '/doctor/settings', icon: Settings },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-white dark:bg-[#0B0F19] py-4 transition-colors duration-150">
      {/* Nav Links */}
      <nav aria-label="Doctor Portal Navigation" className="px-3 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === '/doctor'
              ? pathname === '/doctor'
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-[#fbf5f8] dark:bg-pink-950/40 text-[#aa5588] dark:text-[#dd99bb] border border-[#edd5e3] dark:border-pink-900/60 font-bold shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer: Public Site & Logout */}
      <div className="px-3 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Public Website</span>
        </Link>
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            logout();
          }}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex w-64 bg-white dark:bg-[#0B0F19] min-h-[calc(100vh-64px)] flex-col border-r border-slate-200 dark:border-slate-800 shrink-0 select-none print:hidden transition-colors duration-150">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex print:hidden">
          <div className="w-64 bg-white dark:bg-[#0B0F19] h-full border-r border-slate-200 dark:border-slate-800 flex flex-col animate-in slide-in-from-left duration-200">
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-sm font-bold text-slate-900 dark:text-white">Doctor Menu</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close Doctor Navigation"
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{sidebarContent}</div>
          </div>
          <div className="flex-1" onClick={() => setMobileOpen(false)} />
        </div>
      )}
    </>
  );
}
