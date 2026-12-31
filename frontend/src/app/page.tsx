'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Heart,
  Brain,
  Baby,
  Smile,
  Eye,
  ArrowRight,
  Activity,
  PhoneCall,
  Stethoscope,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import AiSymptomAssistant from '@/components/AiSymptomAssistant';
import DoctorCard from '@/components/DoctorCard';
import NearestBranchBanner from '@/components/NearestBranchBanner';
import { specialtyApi, doctorApi } from '@/lib/api';
import { Specialty, Doctor } from '@/types/doctor';
import { HOSPITAL_IMAGES } from '@/lib/doctorAvatar';

// Dynamic icon mapper for specialties
function getSpecialtyIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('cardio') || lower.includes('heart')) return Heart;
  if (lower.includes('neuro') || lower.includes('brain')) return Brain;
  if (lower.includes('pediatric') || lower.includes('child') || lower.includes('baby')) return Baby;
  if (lower.includes('dental') || lower.includes('tooth') || lower.includes('teeth')) return Smile;
  if (lower.includes('eye') || lower.includes('ophthalm')) return Eye;
  if (lower.includes('ortho') || lower.includes('bone') || lower.includes('joint')) return Activity;
  return Stethoscope;
}

export default function HomePage() {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const [specRes, docRes] = await Promise.all([
        specialtyApi.getAll(),
        doctorApi.getAll(),
      ]);
      if (specRes.success && specRes.data) {
        setSpecialties(specRes.data);
      }
      if (docRes.success && docRes.data) {
        setDoctors(docRes.data);
      }
    } catch (err) {
      console.error('Failed to load home data', err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0B0F19] text-slate-900 dark:text-slate-100 flex flex-col selection:bg-[#aa5588] selection:text-white transition-colors duration-200">
      <Navbar />

      {/* 1. Hero Section - Full-Bleed Hospital Banner */}
      <section className="relative min-h-[540px] lg:min-h-[620px] max-h-[760px] flex flex-col justify-between overflow-hidden">
        <img
          src="/banner/photo_2026-09-02_21-04-07.jpg"
          alt="MundulCare Hospital Building"
          className="absolute inset-0 w-full h-full object-cover object-center lg:object-[center_35%] select-none pointer-events-none"
        />
        {/* Layered cinematic gradients for crisp text readability while showcasing hospital architecture */}
        <div className="absolute inset-0 bg-linear-to-r from-slate-950/80 via-slate-950/45 to-slate-950/20" />
        <div className="absolute inset-0 bg-linear-to-t from-slate-950/65 via-transparent to-slate-950/20" />

        {/* Hero Content Area */}
        <div className="relative z-10 flex-1 flex items-center max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-12 sm:py-16">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-semibold text-[#f3c5dc]">
              <span className="w-2 h-2 rounded-full bg-[#aa5588] animate-pulse" />
              <span>Leading Healthcare & AI Clinical Triaging</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.12]">
              Modern Medical Care, <br />
              <span className="text-[#f3c5dc]">Specialists Matched Instantly.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed">
              Connect directly with verified hospital physicians, view transparent consultation fees, and schedule visits seamlessly. Powered by smart AI clinical triaging.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/doctors"
                className="px-6 py-3.5 rounded-xl bg-[#aa5588] hover:bg-[#924472] text-white font-bold text-sm shadow-lg shadow-[#aa5588]/30 hover:shadow-xl hover:shadow-[#aa5588]/40 transition-all inline-flex items-center gap-2 cursor-pointer active:scale-98"
              >
                <span>Find a Specialist</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#ai-assistant"
                className="px-6 py-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 backdrop-blur-md font-bold text-sm shadow-xs transition-all inline-flex items-center gap-2 cursor-pointer active:scale-98"
              >
                <span>AI Symptom Matcher</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/20 max-w-lg">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-tabular">
                  {doctors.length > 0 ? `${doctors.length}+` : 'Verified'}
                </div>
                <div className="text-xs sm:text-sm text-slate-300 mt-0.5">Hospital Specialists</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white font-tabular">24/7</div>
                <div className="text-xs sm:text-sm text-slate-300 mt-0.5">Emergency Triage</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-[#f3c5dc] font-tabular">99.4%</div>
                <div className="text-xs sm:text-sm text-slate-300 mt-0.5">Patient Satisfaction</div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Scroll Down Indicator */}
        <div className="relative z-10 pb-6 flex justify-center">
          <a
            href="#ai-assistant"
            aria-label="Scroll to AI Clinical Triaging"
            className="flex flex-col items-center gap-1.5 text-white/70 hover:text-white transition-colors group cursor-pointer"
          >
            <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-300 group-hover:text-white transition-colors">
              Explore Medical Services
            </span>
            <div className="w-7 h-7 rounded-full bg-white/10 border border-white/25 flex items-center justify-center backdrop-blur-xs group-hover:bg-white/20 group-hover:border-white/40 transition-all motion-safe:animate-bounce">
              <ChevronDown className="w-4 h-4 text-white" />
            </div>
          </a>
        </div>
      </section>

      {/* 2. Patient Location Filter & Nearest Branch Recommendation */}
      <section id="nearest-branch" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-10 scroll-mt-20">
        <NearestBranchBanner />
      </section>

      {/* 3. Smart Clinical Triaging (AI Symptom Matcher) */}
      <AiSymptomAssistant />

      {/* 3. Verified Specialists (Featured Doctors) */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
          <div>
            <span className="text-xs font-bold text-[#aa5588] dark:text-[#dd99bb] uppercase tracking-wider">
              Verified Specialists
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              Featured Hospital Physicians
            </h2>
          </div>
          <Link
            href="/doctors"
            className="text-xs sm:text-sm font-semibold text-[#aa5588] dark:text-[#dd99bb] hover:text-[#924472] dark:hover:text-[#f3c5dc] hover:underline inline-flex items-center gap-1 transition-colors"
          >
            <span>Browse All Doctors</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 rounded-2xl bg-white dark:bg-[#111726] border border-slate-200/70 dark:border-slate-800 animate-pulse"
              />
            ))}
          </div>
        ) : doctors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.slice(0, 6).map((doc) => (
              <DoctorCard key={doc.id} doctor={doc} />
            ))}
          </div>
        ) : loadError ? (
          <div className="text-center py-12 px-4 bg-white dark:bg-[#111726] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              Specialist directory is taking a moment to load.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Our hospital directory server may be waking up. Please try again in a few seconds.
            </p>
            <button
              type="button"
              onClick={fetchData}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#aa5588] hover:bg-[#924472] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <div className="text-center py-12 bg-white dark:bg-[#111726] rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-sm">
            No specialists are currently available.
          </div>
        )}
      </section>

      {/* 4. Departments (Explore by Medical Specialty) */}
      <section className="py-14 bg-white dark:bg-[#0e1422] border-y border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-3">
            <div>
              <span className="text-xs font-bold text-[#aa5588] dark:text-[#dd99bb] uppercase tracking-wider">
                Departments
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
                Explore by Medical Specialty
              </h2>
            </div>
            <Link
              href="/doctors"
              className="text-xs sm:text-sm font-semibold text-[#aa5588] dark:text-[#dd99bb] hover:text-[#924472] dark:hover:text-[#f3c5dc] hover:underline inline-flex items-center gap-1 transition-colors"
            >
              <span>View All Specialists</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div
                  key={i}
                  className="h-28 rounded-2xl bg-slate-50/70 dark:bg-[#111726] border border-slate-200/80 dark:border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : specialties.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {specialties.map((spec) => {
                const IconComponent = getSpecialtyIcon(spec.name);
                const doctorCount = doctors.filter((d) =>
                  d.specialties?.some((s) => s.id === spec.id)
                ).length;

                return (
                  <Link
                    key={spec.id}
                    href={`/doctors?specialtyId=${spec.id}`}
                    className="p-5 rounded-2xl bg-slate-50/70 dark:bg-[#111726] border border-slate-200/80 dark:border-slate-800 hover:border-[#aa5588]/40 dark:hover:border-[#dd99bb]/40 hover:bg-[#fbf5f8]/50 dark:hover:bg-slate-800/80 transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#aa5588] dark:text-[#dd99bb] flex items-center justify-center mb-3 shadow-2xs group-hover:scale-105 transition-transform">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-[#aa5588] dark:group-hover:text-[#dd99bb] transition-colors">
                        {spec.name}
                      </h3>
                      {spec.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                          {spec.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{doctorCount} {doctorCount === 1 ? 'specialist' : 'specialists'}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-[#aa5588] dark:group-hover:text-[#dd99bb] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 bg-slate-50/70 dark:bg-[#111726] rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs">
              No departments listed yet.
            </div>
          )}
        </div>
      </section>

      {/* 5. Clinical Standards (Hospital Facilities) */}
      <section className="py-14 bg-slate-50/60 dark:bg-[#0B0F19] border-b border-slate-200/80 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-[#aa5588] dark:text-[#dd99bb] uppercase tracking-wider">
              Clinical Standards
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              State-of-the-Art Hospital Facilities
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
              Designed to provide high-standard clinical care, privacy, and seamless consultation workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#111726] shadow-xs dark:shadow-none group flex flex-col">
              <img
                src={HOSPITAL_IMAGES.heroLobby}
                alt="Reception & Check-In"
                className="w-full h-48 object-cover group-hover:scale-102 transition-transform duration-200 shrink-0"
              />
              <div className="p-5 flex-1">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Welcoming Reception & Check-In</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Our front-desk team verifies appointments and guides you to the right department with minimal wait time.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#111726] shadow-xs dark:shadow-none group flex flex-col">
              <img
                src={HOSPITAL_IMAGES.diagnosticsLab}
                alt="Diagnostic Labs"
                className="w-full h-48 object-cover group-hover:scale-102 transition-transform duration-200 shrink-0"
              />
              <div className="p-5 flex-1">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">Rapid Diagnostics Lab</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  On-site clinical diagnostics delivering timely test results to support faster, accurate treatment decisions.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#111726] shadow-xs dark:shadow-none group flex flex-col">
              <img
                src={HOSPITAL_IMAGES.medicalCareCenter}
                alt="Continuous Care"
                className="w-full h-48 object-cover group-hover:scale-102 transition-transform duration-200 shrink-0"
              />
              <div className="p-5 flex-1">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm">24/7 Coordinated Care</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Seamless appointment scheduling, digital prescription slips, and continuous access to specialists.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Minimalist Footer */}
      <footer className="bg-white dark:bg-[#0e1422] py-8 mt-auto border-t border-slate-200/60 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Mundul Care Logo" className="w-5 h-5 object-contain" />
            <span className="font-bold text-slate-900 dark:text-white">Mundul Care</span>
            <span>•</span>
            <span>Appointment & Specialist Management</span>
          </div>

          <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
            <Link href="/doctors" className="hover:text-[#aa5588] dark:hover:text-[#dd99bb] transition-colors">
              Specialist Directory
            </Link>
            <span>•</span>
            <Link href="/queue" className="hover:text-[#aa5588] dark:hover:text-[#dd99bb] transition-colors">
              Live Waiting Queue
            </Link>
            <span>•</span>
            <div className="flex items-center gap-1.5 text-[#aa5588] dark:text-[#dd99bb] font-semibold">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Hotline: +855 12 999 888</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
