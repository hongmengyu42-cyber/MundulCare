'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Loader2, ArrowUpDown, X, Building2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import DoctorCard from '@/components/DoctorCard';
import CustomSelect from '@/components/CustomSelect';
import NearestBranchBanner from '@/components/NearestBranchBanner';
import { specialtyApi, doctorApi } from '@/lib/api';
import { Specialty, Doctor } from '@/types/doctor';
import { useAuth } from '@/context/AuthContext';

const SORT_OPTIONS = [
  { value: 'default', label: 'Default Order' },
  { value: 'fee-asc', label: 'Fee: Low to High' },
  { value: 'fee-desc', label: 'Fee: High to Low' },
  { value: 'exp-desc', label: 'Most Experienced' },
];

function DoctorsList() {
  const { isAuthenticated } = useAuth();
  const searchParams = useSearchParams();
  const initialSpecialtyId = searchParams.get('specialtyId')
    ? Number(searchParams.get('specialtyId'))
    : null;
  const initialBranch = searchParams.get('branch') || null;

  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState<number | null>(initialSpecialtyId);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(initialBranch);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<string>('default');
  const [loading, setLoading] = useState(true);

  // Fetch Specialties
  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        const res = await specialtyApi.getAll();
        if (res.success && res.data) {
          setSpecialties(res.data);
        }
      } catch (err) {
        console.error('Error loading specialties', err);
      }
    };
    fetchSpecialties();
  }, []);

  // Fetch Doctors with filters
  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const res = await doctorApi.getAll({
          specialtyId: selectedSpecialty || undefined,
          search: search.trim() || undefined,
        });
        if (res.success && res.data) {
          setDoctors(res.data);
        }
      } catch (err) {
        console.error('Error loading doctors', err);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounce = setTimeout(() => {
      fetchDoctors();
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [selectedSpecialty, search]);

  // Filter doctors by selected hospital branch (if active)
  const branchFilteredDoctors = selectedBranch
    ? doctors.filter(
        (doc) => (doc.branchName || 'MundulCare Main Campus (Phnom Penh)') === selectedBranch
      )
    : doctors;

  // Client-side sorting
  const sortedDoctors = [...branchFilteredDoctors].sort((a, b) => {
    if (sortBy === 'fee-asc') return a.consultationFee - b.consultationFee;
    if (sortBy === 'fee-desc') return b.consultationFee - a.consultationFee;
    if (sortBy === 'exp-desc') return b.experienceYears - a.experienceYears;
    return 0;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-[#aa5588] selection:text-white transition-colors duration-200">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Our Medical Specialists
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Explore hospital physicians, compare consultation fees, inspect clinic schedules, and reserve appointments with zero friction.
            </p>
          </div>
          {!isAuthenticated && (
            <div className="flex items-center gap-2 self-start sm:self-auto text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-[#111726] py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Guest exploration mode active</span>
            </div>
          )}
        </div>

        {/* Patient Location Filter & Nearest Branch Recommendation */}
        <NearestBranchBanner
          onBranchFilterChange={setSelectedBranch}
          activeBranchFilter={selectedBranch}
        />

        {/* Search & Sort Bar */}
        <div className="bg-white dark:bg-[#111726] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 mb-6 shadow-xs flex flex-col sm:flex-row gap-3 items-stretch sm:items-center transition-colors">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search doctor by name, credentials, or symptoms..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#aa5588]/20 focus:border-[#aa5588] transition-all"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort Selector with Custom Dropdown & Animated Chevron */}
          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1 shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              Sort:
            </span>
            <CustomSelect
              value={sortBy}
              onChange={setSortBy}
              options={SORT_OPTIONS}
              className="flex-1 sm:w-44"
            />
          </div>
        </div>

        {/* Specialty Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedSpecialty(null)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              selectedSpecialty === null
                ? 'bg-[#aa5588] text-white shadow-2xs'
                : 'bg-white dark:bg-[#111726] text-slate-600 dark:text-slate-300 hover:bg-[#fbf5f8] dark:hover:bg-slate-800/80 hover:text-[#aa5588] dark:hover:text-[#dd99bb] border border-slate-200 dark:border-slate-800'
            }`}
          >
            All Specialties
          </button>

          {specialties.map((spec) => (
            <button
              key={spec.id}
              type="button"
              onClick={() => setSelectedSpecialty(spec.id)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                selectedSpecialty === spec.id
                  ? 'bg-[#aa5588] text-white shadow-2xs'
                  : 'bg-white dark:bg-[#111726] text-slate-600 dark:text-slate-300 hover:bg-[#fbf5f8] dark:hover:bg-slate-800/80 hover:text-[#aa5588] dark:hover:text-[#dd99bb] border border-slate-200 dark:border-slate-800'
              }`}
            >
              {spec.name}
            </button>
          ))}
        </div>

        {/* Doctor Grid */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400 dark:text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin text-[#aa5588] dark:text-[#dd99bb] mb-2" />
            <span className="text-sm font-medium">Loading specialists...</span>
          </div>
        ) : sortedDoctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedDoctors.map((doc) => (
              <DoctorCard
                key={doc.id}
                doctor={doc}
                isNearestBranch={
                  Boolean(
                    selectedBranch &&
                      (doc.branchName || 'MundulCare Main Campus (Phnom Penh)') === selectedBranch
                  )
                }
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-[#111726] rounded-2xl border border-slate-200/90 dark:border-slate-800 p-8">
            <div className="w-12 h-12 rounded-full bg-[#fbf5f8] dark:bg-pink-950/40 text-[#aa5588] dark:text-[#dd99bb] flex items-center justify-center mx-auto mb-3">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">No specialists match your search</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
              Try adjusting your search terms or clearing the specialty filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSpecialty(null);
                setSearch('');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#fbf5f8] dark:bg-pink-950/40 text-[#aa5588] dark:text-[#dd99bb] font-semibold text-xs border border-[#edd5e3] dark:border-pink-900/60 hover:bg-[#f6e8f1] dark:hover:bg-pink-950/60 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default function DoctorsPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-slate-400 text-xs">Loading directory...</div>}>
      <DoctorsList />
    </Suspense>
  );
}
