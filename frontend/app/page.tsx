'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { useLandingText } from '@/lib/i18n/landing';

// ─── Types ────────────────────────────────────────────────────────────────────
type Mode = 'seeker' | 'recruiter';

// ─── Constants ────────────────────────────────────────────────────────────────
const ACCENT = {
  seeker:    { color: '#3b82f6', soft: 'rgba(59,130,246,0.10)', border: 'rgba(59,130,246,0.22)' },
  recruiter: { color: '#f97316', soft: 'rgba(249,115,22,0.10)',  border: 'rgba(249,115,22,0.22)'  },
};

const SEEKER_PHRASES = [
  'actually reading?',
  'working for you?',
  'beating the bots?',
  'getting you hired?',
  'ATS-proof yet?',
];

const RECRUITER_PHRASES = [
  'before anyone else does.',
  'faster than ever.',
  'without the guesswork.',
  'on merit, not luck.',
  'in seconds, not hours.',
];

const SEEKER_PHRASES_FR = [
  'vraiment lu ?',
  'efficace ?',
  'prêt pour les ATS ?',
  'convaincant ?',
  'à la hauteur ?',
];

const RECRUITER_PHRASES_FR = [
  'avant tout le monde.',
  'plus vite que jamais.',
  'sans tâtonner.',
  'au mérite.',
  'en quelques secondes.',
];

// ─── Looping typewriter hook ──────────────────────────────────────────────────
function useLoopingTypewriter(phrases: string[], typeSpeed = 72, deleteSpeed = 36, pauseMs = 1800) {
  const [displayed, setDisplayed] = useState('');
  const [done, setDone] = useState(false);
  const indexRef = useRef(0);
  const phrasesRef = useRef(phrases);

  useEffect(() => {
    phrasesRef.current = phrases;
    indexRef.current = 0;
    setDisplayed('');
    setDone(false);
  }, [phrases]);

  useEffect(() => {
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;

    function typePhrase(phrase: string, pos: number) {
      if (cancelled) return;
      if (pos <= phrase.length) {
        setDisplayed(phrase.slice(0, pos));
        setDone(pos === phrase.length);
        timeout = setTimeout(() => typePhrase(phrase, pos + 1), typeSpeed);
      } else {
        // pause then erase
        timeout = setTimeout(() => erasePhrase(phrase, phrase.length), pauseMs);
      }
    }

    function erasePhrase(phrase: string, pos: number) {
      if (cancelled) return;
      if (pos >= 0) {
        setDisplayed(phrase.slice(0, pos));
        setDone(false);
        timeout = setTimeout(() => erasePhrase(phrase, pos - 1), deleteSpeed);
      } else {
        indexRef.current = (indexRef.current + 1) % phrasesRef.current.length;
        timeout = setTimeout(() => typePhrase(phrasesRef.current[indexRef.current], 0), 200);
      }
    }

    typePhrase(phrasesRef.current[indexRef.current], displayed.length || 0);
    return () => { cancelled = true; clearTimeout(timeout); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phrases]);

  return { displayed, done };
}

// ─── Inline SVG icons ─────────────────────────────────────────────────────────
const IconArrowRight = ({ size = 16, color = 'currentColor' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconCheck = ({ color = '#22c55e' }: { color?: string }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M2 6l3 3 5-5" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const IconX = ({ color = '#ef4444' }: { color?: string }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M3 3l6 6M9 3l-6 6" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ─── Card visual modules ──────────────────────────────────────────────────────

function SeekerScoreVisual({ accent }: { accent: string }) {
  const tr = useLandingText();
  const r = 38, circ = 2 * Math.PI * r, score = 73, dash = (score / 100) * circ;
  return (
    <div className="flex items-center justify-center h-full gap-6">
      <div className="relative w-24 h-24 flex-shrink-0">
        <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--progress-track)" strokeWidth="8"/>
          <circle cx="50" cy="50" r={r} fill="none" stroke={accent} strokeWidth="8"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"/>
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span style={{ fontSize: 22, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 2 }}>/100</span>
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {[['Keywords', 91],['Format', 88],['Length', 74],['Sections', 56]].map(([label, val]) => (
          <div key={label as string} className="flex items-center gap-2">
            <span style={{ fontSize: 11, color: 'var(--text-faint)', width: 56 }}>{tr(label as string)}</span>
            <div style={{ width: 64, height: 4, borderRadius: 9999, background: 'var(--progress-track)' }}>
              <div style={{ width: `${val}%`, height: '100%', borderRadius: 9999, background: accent }}/>
            </div>
            <span style={{ fontSize: 11, color: 'var(--text-body)' }}>{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SeekerGapVisual({ accent }: { accent: string }) {
  const tr = useLandingText();
  const present = ['Communication','Leadership','Agile','SQL','Python'];
  const missing  = ['Kubernetes','Terraform','CI/CD','GraphQL'];
  return (
    <div className="flex flex-col gap-3 h-full justify-center px-2">
      <div className="flex flex-wrap gap-1.5">
        {present.map(k => (
          <span key={k} className="flex items-center gap-1 px-2 py-0.5 rounded-full text-emerald-700 dark:text-emerald-400"
            style={{ background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.28)', fontSize: 11 }}>
            <IconCheck/> {tr(k)}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {missing.map(k => (
          <span key={k} className="flex items-center gap-1 px-2 py-0.5 rounded-full text-red-600 dark:text-red-400"
            style={{ background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.25)', fontSize: 11 }}>
            <IconX/> {tr(k)}
          </span>
        ))}
      </div>
      <p style={{ fontSize: 11, color: 'var(--text-faint)', marginTop: 4 }}>{tr('4 high-impact keywords missing from your resume')}</p>
    </div>
  );
}

function SeekerMatchVisual({ accent }: { accent: string }) {
  const tr = useLandingText();
  const r = 42, circ = 2 * Math.PI * r, score = 84, dash = (score / 100) * circ;
  return (
    <div className="flex items-center justify-center h-full gap-5">
      <div className="relative w-28 h-28 flex-shrink-0">
        <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--progress-track)" strokeWidth="7"/>
          <circle cx="50" cy="50" r={r} fill="none" stroke={accent} strokeWidth="7"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"/>
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span style={{ fontSize: 24, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1 }}>{score}%</span>
          <span style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 2 }}>{tr('Match')}</span>
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="text-emerald-700 dark:text-emerald-400" style={{ padding: '6px 12px', borderRadius: 8, background: 'rgba(34,197,94,0.10)', border: '1px solid rgba(34,197,94,0.24)', fontSize: 11 }}>{tr('↑ +11 pts potential')}</div>
        <p style={{ fontSize: 11, color: 'var(--text-faint)', lineHeight: 1.5 }}>{tr('Add 3 missing keywords')}<br/>{tr('to reach 95% match')}</p>
      </div>
    </div>
  );
}

function SeekerFixVisual({ accent }: { accent: string }) {
  const tr = useLandingText();
  return (
    <div className="h-full flex flex-col justify-center gap-2 font-mono text-xs px-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
      <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.20)', lineHeight: 1.7 }}>
        <span style={{ color: 'var(--text-faint)', userSelect: 'none' }}>- </span>
        <span className="text-red-600 dark:text-red-400" style={{ textDecoration: 'line-through' }}>{tr('Responsible for managing projects and working with teams to deliver results on time')}</span>
      </div>
      <div style={{ padding: '10px 14px', borderRadius: 8, background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.22)', lineHeight: 1.7 }}>
        <span style={{ color: 'var(--text-faint)', userSelect: 'none' }}>+ </span>
        <span className="text-emerald-700 dark:text-emerald-400">{tr('Led cross-functional team of 8 to deliver 4 product sprints, reducing time-to-market by 30%')}</span>
      </div>
      <p style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 2 }}>{tr('AI rewrites weak bullets into quantified impact')}</p>
    </div>
  );
}

function HRRankVisual({ accent }: { accent: string }) {
  const tr = useLandingText();
  const candidates = [
    { name: 'Amira S.',  score: 94, tag: 'Top Match' },
    { name: 'James K.',  score: 87, tag: '' },
    { name: 'Priya M.',  score: 81, tag: '' },
    { name: 'Leo T.',    score: 68, tag: '' },
  ];
  return (
    <div className="flex flex-col gap-2 h-full justify-center px-1">
      {candidates.map((c, i) => (
        <div key={c.name} className="flex items-center gap-3">
          <span style={{ fontSize: 11, color: 'var(--text-faint)', width: 14, textAlign: 'right' }}>{i + 1}</span>
          <div style={{ flex: 1, height: 28, borderRadius: 6, background: 'var(--progress-track)', position: 'relative', overflow: 'hidden' }}>
            <div style={{ width: `${c.score}%`, height: '100%', borderRadius: 6, background: i === 0 ? accent : `${accent}55`, transition: 'width 600ms ease' }}/>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: i === 0 ? '#fff' : 'var(--text-primary)', fontWeight: 500 }}>{c.name}</span>
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-body)', width: 28, textAlign: 'right' }}>{c.score}</span>
          {c.tag && <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 9999, background: `${accent}18`, color: accent, border: `1px solid ${accent}33` }}>{tr(c.tag)}</span>}
        </div>
      ))}
    </div>
  );
}

function HRCriteriaVisual({ accent }: { accent: string }) {
  const tr = useLandingText();
  const required = ['Python 3+','5+ yrs exp','Data Science','Remote OK'];
  const missing  = ['Spanish','PhD','Team Lead','Security+'];
  return (
    <div className="flex flex-col gap-3 h-full justify-center px-2">
      <div style={{ fontSize: 11, color: 'var(--text-faint)', marginBottom: 2 }}>{tr('Role criteria — Senior ML Engineer')}</div>
      <div className="flex flex-wrap gap-1.5">
        {required.map(k => (
          <span key={k} className="flex items-center gap-1 px-2 py-0.5 rounded-full"
            style={{ background: `${accent}12`, border: `1px solid ${accent}30`, color: accent, fontSize: 11 }}>
            <IconCheck color={accent}/> {tr(k)}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {missing.map(k => (
          <span key={k} className="flex items-center gap-1 px-2 py-0.5 rounded-full"
            style={{ background: 'var(--progress-track)', border: '1px solid var(--border)', color: 'var(--text-faint)', fontSize: 11 }}>
            <IconX color="var(--text-faint)"/> {tr(k)}
          </span>
        ))}
      </div>
    </div>
  );
}

function HRBlindVisual({ accent }: { accent: string }) {
  const tr = useLandingText();
  const r = 40, circ = 2 * Math.PI * r, score = 91, dash = (score / 100) * circ;
  return (
    <div className="flex items-center justify-center h-full gap-5">
      <div className="relative w-24 h-24 flex-shrink-0">
        <svg viewBox="0 0 100 100" className="w-24 h-24 -rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="var(--progress-track)" strokeWidth="8"/>
          <circle cx="50" cy="50" r={r} fill="none" stroke={accent} strokeWidth="8"
            strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"/>
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center">
          <span style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1 }}>{score}</span>
          <span style={{ fontSize: 10, color: 'var(--text-faint)', marginTop: 2 }}>{tr('Merit')}</span>
        </span>
      </div>
      <div className="flex flex-col gap-2">
        {['Name','Location','Age','Photo'].map(field => (
          <div key={field} className="flex items-center gap-2">
            <span style={{ fontSize: 11, color: 'var(--text-faint)', width: 56 }}>{tr(field)}</span>
            <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 9999, background: 'var(--progress-track)', color: 'var(--text-faint)', fontFamily: 'monospace', letterSpacing: 3 }}>● ● ● ●</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HRPipelineVisual({ accent }: { accent: string }) {
  const tr = useLandingText();
  const sources = [
    { name: 'Referrals', pct: 38, quality: 94 },
    { name: 'LinkedIn',  pct: 31, quality: 71 },
    { name: 'Indeed',    pct: 22, quality: 58 },
    { name: 'Other',     pct: 9,  quality: 43 },
  ];
  return (
    <div className="flex flex-col gap-2.5 h-full justify-center px-1">
      <div className="flex justify-between" style={{ fontSize: 10, color: 'var(--text-faint)', marginBottom: 2 }}>
        <span>{tr('Source')}</span><span>{tr('Volume')}</span><span>{tr('Quality')}</span>
      </div>
      {sources.map(s => (
        <div key={s.name} className="flex items-center gap-2">
          <span style={{ fontSize: 11, color: 'var(--text-body)', width: 64 }}>{tr(s.name)}</span>
          <div style={{ flex: 1, height: 6, borderRadius: 9999, background: 'var(--progress-track)' }}>
            <div style={{ width: `${s.pct}%`, height: '100%', borderRadius: 9999, background: accent }}/>
          </div>
          <span style={{ fontSize: 11, color: 'var(--text-faint)', width: 20, textAlign: 'right' }}>{s.pct}%</span>
          <span style={{ fontSize: 11, fontWeight: 500, color: s.quality >= 80 ? '#22c55e' : s.quality >= 60 ? '#f59e0b' : '#ef4444', width: 28 }}>{s.quality}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Feature card data ────────────────────────────────────────────────────────
const SEEKER_CARDS = [
  {
    num: '01', title: 'ATS Score',
    desc: 'Instant breakdown of how automated systems read your resume across keywords, format, length, and section structure.',
    visual: (a: string) => <SeekerScoreVisual accent={a}/>,
  },
  {
    num: '02', title: 'Keyword Gap Detector',
    desc: 'Side-by-side view of exactly which skills the job description demands that your resume is missing.',
    visual: (a: string) => <SeekerGapVisual accent={a}/>,
  },
  {
    num: '03', title: 'Job Match Score',
    desc: 'Real-time match percentage against any posting — plus a prioritized action list to close the gap.',
    visual: (a: string) => <SeekerMatchVisual accent={a}/>,
  },
  {
    num: '04', title: 'AI Rewrite Engine',
    desc: 'Weak bullets are rewritten into quantified impact statements that ATS systems rank highly.',
    visual: (a: string) => <SeekerFixVisual accent={a}/>,
  },
];

const RECRUITER_CARDS = [
  {
    num: '01', title: 'Mass Screening',
    desc: 'Rank hundreds of applicants in seconds. Every candidate gets a transparent score against your exact role criteria.',
    visual: (a: string) => <HRRankVisual accent={a}/>,
    wide: true,
  },
  {
    num: '02', title: 'Custom Criteria Engine',
    desc: 'Define your own must-have and nice-to-have attributes. Krino scores every resume against your rubric, not a generic model.',
    visual: (a: string) => <HRCriteriaVisual accent={a}/>,
    wide: false,
  },
  {
    num: '03', title: 'Blind Review Mode',
    desc: 'Strip names, photos, and location from all resumes before scoring. Hire on merit, audit-ready by design.',
    visual: (a: string) => <HRBlindVisual accent={a}/>,
    wide: false,
  },
  {
    num: '04', title: 'Pipeline Intelligence',
    desc: 'Track which sourcing channels actually produce quality hires so you can cut spend on noise and double down on signal.',
    visual: (a: string) => <HRPipelineVisual accent={a}/>,
    wide: false,
  },
];

// ─── Card component ───────────────────────────────────────────────────────────
function FeatureCard({ num, title, desc, visual, accent }: {
  num: string; title: string; desc: string;
  visual: (a: string) => React.ReactNode;
  accent: string;
}) {
  const tr = useLandingText();
  return (
    <div
      style={{
        padding: 1,
        borderRadius: 32,
        background: 'var(--card-shell-gradient)',
        height: '100%',
      }}
    >
      <div
        style={{
          borderRadius: 31,
          background: 'var(--card-inner-bg)',
          boxShadow: 'var(--shadow-card)',
          padding: 8,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        <div
          className="landing-feature-well"
          style={{
            flex: 1,
            minHeight: 180,
            borderRadius: 24,
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {visual(accent)}
        </div>
        <div style={{ padding: '18px 20px 16px' }}>
          <div className="flex items-center gap-2 mb-2">
            <span
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 22, height: 22, borderRadius: 6,
                background: `${accent}18`, border: `1px solid ${accent}33`,
                fontSize: 10, fontWeight: 600, color: accent, flexShrink: 0,
              }}
            >{num}</span>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>{tr(title)}</h3>
          </div>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--text-body)', lineHeight: 1.65, fontWeight: 400 }}>{tr(desc)}</p>
        </div>
      </div>
    </div>
  );
}

// ─── Pricing card ─────────────────────────────────────────────────────────────
function PricingCard({
  name, price, priceNote, desc, features, cta, ctaHref, highlighted, accent,
}: {
  name: string; price: string; priceNote: string; desc: string;
  features: string[]; cta: string; ctaHref: string;
  highlighted?: boolean; accent: string;
}) {
  const tr = useLandingText();
  return (
    <div
      style={{
        padding: 1,
        borderRadius: 32,
        background: highlighted
          ? `linear-gradient(135deg, ${accent}66 0%, ${accent}22 100%)`
          : 'var(--card-shell-gradient)',
        flex: 1,
      }}
    >
      <div
        className={highlighted ? 'landing-dark-card' : undefined}
        style={{
          borderRadius: 31,
          background: highlighted ? '#111827' : 'var(--card-inner-bg)',
          boxShadow: highlighted
            ? '0 0 0 1px rgba(0,0,0,0.18), 0 12px 40px rgba(0,0,0,0.22)'
            : 'var(--shadow-card)',
          padding: '32px 28px 28px',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {highlighted && (
          <div aria-hidden style={{
            position: 'absolute', top: '-30%', right: '-10%',
            width: 200, height: 200, borderRadius: '50%',
            background: `radial-gradient(circle, ${accent}33 0%, transparent 70%)`,
            pointerEvents: 'none',
          }}/>
        )}
        {highlighted && (
          <span style={{
            display: 'inline-block', marginBottom: 16, alignSelf: 'flex-start',
            fontSize: 10, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase',
            padding: '3px 10px', borderRadius: 9999,
            background: `${accent}22`, color: accent, border: `1px solid ${accent}44`,
          }}>{tr('Most popular')}</span>
        )}
        <div style={{ marginBottom: 20 }}>
          <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 500, color: highlighted ? '#9CA3AF' : 'var(--text-body)' }}>{tr(name)}</p>
          <div className="flex items-end gap-1">
            <span style={{ fontSize: 40, fontWeight: 600, color: highlighted ? '#FFFFFF' : 'var(--text-primary)', lineHeight: 1, letterSpacing: '-0.03em' }}>{tr(price)}</span>
            <span style={{ fontSize: 13, color: highlighted ? '#9CA3AF' : 'var(--text-faint)', marginBottom: 6 }}>{priceNote ? tr(priceNote) : null}</span>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 13, color: highlighted ? '#9CA3AF' : 'var(--text-body)', lineHeight: 1.6 }}>{tr(desc)}</p>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
          {features.map(f => (
            <div key={f} className="flex items-start gap-2">
              <span style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: 16, height: 16, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                background: highlighted ? `${accent}22` : 'rgba(34,197,94,0.12)',
              }}>
                <IconCheck color={highlighted ? accent : '#22c55e'}/>
              </span>
              <span style={{ fontSize: 13, color: highlighted ? '#D1D5DB' : 'var(--text-body)', lineHeight: 1.5 }}>{tr(f)}</span>
            </div>
          ))}
        </div>
        <Link
          href={ctaHref}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '12px 24px', borderRadius: 9999,
            background: highlighted ? '#FFFFFF' : 'var(--nav-active-bg)',
            color: highlighted ? '#111827' : 'var(--nav-active-text)',
            fontSize: 14, fontWeight: 500, textDecoration: 'none',
            boxShadow: highlighted
              ? 'rgba(0,0,0,0.14) 0px 4px 12px'
              : 'var(--shadow-cta)',
            transition: 'transform 150ms ease, opacity 150ms ease',
            position: 'relative', zIndex: 1,
          }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-1px)')}
          onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
        >
          {tr(cta)} <IconArrowRight size={14} color={highlighted ? '#111827' : 'var(--nav-active-text)'}/>
        </Link>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const tr = useLandingText();
  const [mode, setMode] = useState<Mode>('seeker');
  const [scrolled, setScrolled] = useState(false);
  const pillRef       = useRef<HTMLDivElement>(null);
  const seekerRef     = useRef<HTMLButtonElement>(null);
  const recruiterRef  = useRef<HTMLButtonElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  const accent  = ACCENT[mode];
  const { locale } = useLanguage();
  const phrases = locale === 'fr'
    ? (mode === 'seeker' ? SEEKER_PHRASES_FR : RECRUITER_PHRASES_FR)
    : (mode === 'seeker' ? SEEKER_PHRASES : RECRUITER_PHRASES);
  const { displayed: typedText, done: typeDone } = useLoopingTypewriter(phrases, 72, 36, 1800);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  const updateIndicator = (m: Mode) => {
    const btn  = m === 'seeker' ? seekerRef.current : recruiterRef.current;
    const pill = pillRef.current;
    if (!btn || !pill) return;
    const br = btn.getBoundingClientRect();
    const pr = pill.getBoundingClientRect();
    setIndicatorStyle({ left: br.left - pr.left, width: br.width });
  };

  useEffect(() => { updateIndicator(mode); }, [mode, locale]);

  const SEEKER_PLANS = [
    {
      name: 'Free', price: '$0', priceNote: '/ forever',
      desc: 'Get started with the basics. Perfect for one-time job applications.',
      features: ['3 resume analyses / month','ATS score breakdown','Keyword gap view','Basic rewrite suggestions'],
      cta: 'Get started free', ctaHref: '/auth/register', highlighted: false,
    },
    {
      name: 'Pro', price: '$12', priceNote: '/ month',
      desc: 'For active job seekers who apply to multiple roles every week.',
      features: ['Unlimited resume analyses','AI rewrite engine','Job match scoring (unlimited)','Priority ATS keyword suggestions','Export optimised resume PDF'],
      cta: 'Start Pro free trial', ctaHref: '/auth/register?plan=pro', highlighted: true,
    },
    {
      name: 'Teams', price: '$29', priceNote: '/ month',
      desc: 'For career coaches and small recruiting agencies.',
      features: ['Up to 5 team members','Shared candidate pool','Bulk resume uploads','Custom branding on reports','Priority support'],
      cta: 'Talk to us', ctaHref: '/auth/register?plan=teams', highlighted: false,
    },
  ];

  const RECRUITER_PLANS = [
    {
      name: 'Starter', price: '$0', priceNote: '/ forever',
      desc: 'Try Krino screening with a single active role.',
      features: ['1 active job posting','Up to 50 candidates / role','AI candidate ranking','Blind review mode'],
      cta: 'Start screening free', ctaHref: '/auth/register', highlighted: false,
    },
    {
      name: 'Growth', price: '$49', priceNote: '/ month',
      desc: 'For growing HR teams hiring across multiple roles simultaneously.',
      features: ['10 active job postings','Unlimited candidates','Custom criteria engine','Pipeline analytics dashboard','Blind review mode','CSV export'],
      cta: 'Start Growth trial', ctaHref: '/auth/register?plan=growth', highlighted: true,
    },
    {
      name: 'Enterprise', price: 'Custom', priceNote: '',
      desc: 'For large organisations with ATS integrations and compliance needs.',
      features: ['Unlimited postings & candidates','ATS integrations (Greenhouse, Lever)','SSO & advanced permissions','Audit logs & compliance reports','Dedicated account manager'],
      cta: 'Contact sales', ctaHref: '/auth/register?plan=enterprise', highlighted: false,
    },
  ];

  const plans = mode === 'seeker' ? SEEKER_PLANS : RECRUITER_PLANS;

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--background)', color: 'var(--text-primary)', fontFamily: 'var(--font-sans)', overflowX: 'hidden' }}>

      {/* ambient glow */}
      <div aria-hidden className="landing-ambient-glow" style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
      }}/>

      {/* grid overlay */}
      <div aria-hidden className="bg-grid" style={{
        position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0,
      }}/>

      {/* ── HEADER ── */}
      <header className="landing-header" style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 24px', height: 60,
        background: scrolled ? 'var(--topbar-bg)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--topbar-border)' : '1px solid transparent',
        transition: 'background 300ms ease, border-color 300ms ease',
      }}>
        <Link href="/" className="flex items-center gap-2 no-underline" style={{ textDecoration: 'none' }}>
          <Image src="/logo.png" alt="Krino" width={40} height={40} priority style={{ objectFit: 'contain' }}/>
          <span className="landing-brand-name" style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Krino</span>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle variant="icon" />
          <LanguageSwitcher />
          <Link href="/auth/login" className="landing-signin text-[var(--text-body)] hover:text-[var(--text-primary)]" style={{ fontSize: 13, fontWeight: 500, padding: '8px 14px', borderRadius: 9999, textDecoration: 'none', transition: 'color 150ms ease' }}
          >{tr('Sign in')}</Link>
          <Link href="/auth/register" style={{
            fontSize: 13, fontWeight: 500, color: 'var(--nav-active-text)',
            padding: '8px 20px', borderRadius: 9999,
            background: 'var(--nav-active-bg)', textDecoration: 'none',
            boxShadow: 'var(--shadow-cta)',
            transition: 'opacity 150ms ease, transform 150ms ease',
            display: 'inline-flex', alignItems: 'center', gap: 6,
          }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.opacity = '0.88'; (e.currentTarget as HTMLElement).style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.opacity = '1'; (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
          >{tr('Get started')}</Link>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main style={{ position: 'relative', zIndex: 1 }}>

        {/* HERO */}
        <section style={{
          paddingTop: 140, paddingBottom: 80, paddingLeft: 24, paddingRight: 24,
          maxWidth: 1200, margin: '0 auto',
          display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
        }}>
          {/* social proof pill */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '6px 14px 6px 8px', borderRadius: 9999,
            background: 'var(--surface-glass)', backdropFilter: 'blur(8px)',
            border: '1px solid var(--border)', boxShadow: 'var(--shadow-soft)',
            marginBottom: 36,
          }}>
            <div className="flex -space-x-1.5">
              {['#3b82f6','#f97316','#22c55e'].map((c, i) => (
                <div key={i} style={{
                  width: 22, height: 22, borderRadius: '50%',
                  background: c, border: '2px solid var(--background)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 8, color: '#fff', fontWeight: 700,
                }}>{['AK','JT','PM'][i]}</div>
              ))}
            </div>
            <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--text-body)' }}>{tr('Trusted by 2,800+ job seekers & recruiters')}</span>
          </div>

          {/* mode toggle */}
          <div
            ref={pillRef}
            role="group" aria-label={tr('Select user mode')}
            style={{
              position: 'relative', display: 'inline-flex', alignItems: 'center',
              background: 'var(--surface-glass)', backdropFilter: 'blur(8px)',
              border: '1px solid var(--border-strong)', borderRadius: 9999,
              padding: 4, marginBottom: 40, boxShadow: 'var(--shadow-soft)',
            }}
          >
            <div aria-hidden style={{
              position: 'absolute', top: 4, height: 'calc(100% - 8px)',
              borderRadius: 9999, background: accent.color,
              left: indicatorStyle.left, width: indicatorStyle.width,
              transition: 'left 300ms cubic-bezier(0.4,0,0.2,1), width 300ms cubic-bezier(0.4,0,0.2,1), background 300ms ease',
              zIndex: 0, boxShadow: `0 2px 8px ${accent.color}44`,
            }}/>
            <button ref={seekerRef} onClick={() => setMode('seeker')} aria-pressed={mode === 'seeker'}
              style={{ position: 'relative', zIndex: 1, padding: '7px 18px', borderRadius: 9999, fontSize: 13, fontWeight: 500, color: mode === 'seeker' ? '#fff' : 'var(--text-body)', background: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 200ms ease', whiteSpace: 'nowrap' }}
            >{tr('Job Hunter')}</button>
            <button ref={recruiterRef} onClick={() => setMode('recruiter')} aria-pressed={mode === 'recruiter'}
              style={{ position: 'relative', zIndex: 1, padding: '7px 18px', borderRadius: 9999, fontSize: 13, fontWeight: 500, color: mode === 'recruiter' ? '#fff' : 'var(--text-body)', background: 'transparent', border: 'none', cursor: 'pointer', transition: 'color 200ms ease', whiteSpace: 'nowrap' }}
            >{tr('HR Teams')}</button>
          </div>

          {/* headline */}
          <h1 style={{
            margin: 0,
            fontSize: 'clamp(40px, 7vw, 88px)',
            fontWeight: 500, lineHeight: 1.1,
            letterSpacing: '-0.025em', color: 'var(--text-primary)', maxWidth: 900,
          }}>
            {mode === 'seeker' ? (
              <>{tr('Is your resume')}<br/>
                <span style={{ color: accent.color }}>
                  {typedText}{!typeDone && <span className="tw-cursor" aria-hidden>|</span>}
                </span>
              </>
            ) : (
              <>{tr('Find the right hire')}<br/>
                <span style={{ color: accent.color }}>
                  {typedText}{!typeDone && <span className="tw-cursor" aria-hidden>|</span>}
                </span>
              </>
            )}
          </h1>

          <p style={{
            marginTop: 24, marginBottom: 48,
            fontSize: 'clamp(15px, 2vw, 18px)', fontWeight: 400,
            lineHeight: 1.7, color: 'var(--text-body)', maxWidth: 580, letterSpacing: '0.01em',
          }}>
            {mode === 'seeker'
              ? tr('ATS systems reject 75% of resumes before a human sees them. Krino shows you exactly why — and how to fix it in seconds.')
              : tr('Manual screening wastes 80% of recruiter time on unqualified resumes. Krino ranks candidates instantly against your exact criteria.')}
          </p>

          <div className="flex items-center gap-3 flex-wrap justify-center">
            <Link href="/auth/register" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '14px 32px', borderRadius: 9999,
              background: 'var(--nav-active-bg)', color: 'var(--nav-active-text)',
              fontSize: 15, fontWeight: 500, letterSpacing: '0.01em', textDecoration: 'none',
              boxShadow: 'var(--shadow-cta)',
              transition: 'transform 150ms ease, opacity 150ms ease',
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
            >
              {mode === 'seeker' ? tr('Analyse my resume') : tr('Start screening')}
              <IconArrowRight size={15} color="var(--nav-active-text)"/>
            </Link>
            <Link href="#features"
              className="border border-[var(--border-strong)] text-[var(--text-body)] hover:text-[var(--text-primary)] hover:border-[var(--text-body)]"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '14px 24px', borderRadius: 9999,
                background: 'transparent',
                fontSize: 14, fontWeight: 500, textDecoration: 'none',
                transition: 'border-color 150ms ease, color 150ms ease',
              }}
            >{tr('See how it works')}</Link>
          </div>

          <div style={{ marginTop: 48, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', justifyContent: 'center' }}>
            {[{ val: '75%', label: 'ATS rejection rate' },{ val: '2.8K', label: 'Resumes analysed' },{ val: '94%', label: 'Pass-rate improvement' }].map((s, i, arr) => (
              <div key={s.val} className="flex items-center gap-2">
                <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--text-primary)' }}>{s.val}</span>
                <span style={{ fontSize: 12, color: 'var(--text-faint)', fontWeight: 400 }}>{tr(s.label)}</span>
                {i < arr.length - 1 && <span style={{ color: 'var(--border-strong)', margin: '0 4px' }}>·</span>}
              </div>
            ))}
          </div>
        </section>

        {/* ── FEATURE BENTO ── */}
        <section id="features" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 100px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <div style={{ height: 1, flex: 1, background: 'var(--border)' }}/>
            <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>
              {mode === 'seeker' ? tr('Job Hunter Features') : tr('HR Teams Features')}
            </span>
            <div style={{ height: 1, flex: 1, background: 'var(--border)' }}/>
          </div>

          {mode === 'seeker' ? (
            // Seeker: 3-col top row + full-width bottom
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }} className="bento-seeker">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0 }} className="bento-top">
                {SEEKER_CARDS.slice(0, 3).map(card => (
                  <div key={card.num} style={{ padding: 6, height: 340 }}>
                    <FeatureCard {...card} accent={accent.color}/>
                  </div>
                ))}
              </div>
              <div style={{ padding: 6 }}>
                <FeatureCard {...SEEKER_CARDS[3]} accent={accent.color}/>
              </div>
            </div>
          ) : (
            // Recruiter: 2+1 top row + 1+1 bottom row, zero gap
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'auto auto', gap: 0 }} className="bento-recruiter">
              <div style={{ gridColumn: 'span 2', padding: 6, minHeight: 320 }}>
                <FeatureCard {...RECRUITER_CARDS[0]} accent={accent.color}/>
              </div>
              <div style={{ gridColumn: 'span 1', padding: 6, minHeight: 320 }}>
                <FeatureCard {...RECRUITER_CARDS[1]} accent={accent.color}/>
              </div>
              <div style={{ gridColumn: 'span 1', padding: 6, minHeight: 300 }}>
                <FeatureCard {...RECRUITER_CARDS[2]} accent={accent.color}/>
              </div>
              <div style={{ gridColumn: 'span 1', padding: 6, minHeight: 300 }}>
                <FeatureCard {...RECRUITER_CARDS[3]} accent={accent.color}/>
              </div>
              {/* empty cell to fill 3rd column on bottom row */}
              <div style={{ gridColumn: 'span 1', padding: 6, minHeight: 300 }}>
                <div style={{
                  height: '100%', borderRadius: 32,
                  background: 'var(--recruiter-soft)',
                  border: '1.5px dashed var(--recruiter-soft-border)',
                  display: 'flex', flexDirection: 'column',
                  alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                  <span style={{ fontSize: 22 }}>🚀</span>
                  <span style={{ fontSize: 13, color: 'var(--text-body)', fontWeight: 500 }}>{tr('More coming soon')}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-faint)' }}>{tr('ATS integrations & more')}</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ── SOCIAL PROOF ── */}
        <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 100px' }}>
          <div style={{ padding: 1, borderRadius: 32, background: 'var(--card-shell-gradient)' }}>
            <div style={{
              borderRadius: 31, background: 'var(--card-inner-bg)',
              boxShadow: 'var(--shadow-card)',
              padding: '48px',
              display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0,
            }} className="social-grid">
              {[
                { quote: '"Krino showed me in seconds why I kept getting ghosted. 3 keywords missing. Fixed them. Got 5 interviews in a week."', name: 'Amira K.', role: 'Software Engineer', avatar: '#3b82f6', initials: 'AK' },
                { quote: '"We cut screening time from 6 hours to 40 minutes per role. The blind review mode is now a requirement for every hire."', name: 'Jason T.', role: 'Head of Talent, Series B startup', avatar: '#f97316', initials: 'JT' },
                { quote: '"My ATS score went from 51 to 89 in one session. The keyword gap view is the most useful job-search tool I have ever seen."', name: 'Priya M.', role: 'Product Manager', avatar: '#22c55e', initials: 'PM' },
              ].map((t, i, arr) => (
                <div key={t.name} style={{ padding: '0 36px', borderRight: i < arr.length - 1 ? '1px solid var(--border)' : 'none' }} className="testimonial-item">
                  <p style={{ margin: '0 0 20px', fontSize: 14, color: 'var(--text-body)', lineHeight: 1.75, fontStyle: 'italic' }}>{tr(t.quote)}</p>
                  <div className="flex items-center gap-3">
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: t.avatar, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>{t.initials}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>{t.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-faint)' }}>{tr(t.role)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── PRICING ── */}
        <section id="pricing" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 100px' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
              <div style={{ height: 1, flex: 1, background: 'var(--border)' }}/>
              <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>{tr('Pricing')}</span>
              <div style={{ height: 1, flex: 1, background: 'var(--border)' }}/>
            </div>
            <h2 style={{ margin: '0 0 12px', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 500, color: 'var(--text-primary)', letterSpacing: '-0.025em', lineHeight: 1.1 }}>{tr('Simple, transparent pricing.')}</h2>
            <p style={{ fontSize: 16, fontWeight: 400, color: 'var(--text-body)', letterSpacing: '0.01em', lineHeight: 1.7 }}>
              {mode === 'seeker' ? tr('Start free. Upgrade when you need more analyses or AI rewrites.') : tr('Start free with one role. Scale when your pipeline grows.')}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'stretch' }} className="pricing-grid">
            {plans.map(plan => <PricingCard key={plan.name} {...plan} accent={accent.color}/>)}
          </div>
          <p style={{ textAlign: 'center', marginTop: 24, fontSize: 12, color: 'var(--text-faint)' }}>{tr('All plans include a 14-day free trial. No credit card required to start.')}</p>
        </section>

        {/* ── CTA ── */}
        <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 120px' }}>
          <div style={{ padding: 1, borderRadius: 32, background: 'var(--card-shell-gradient)' }}>
            <div className="landing-dark-card" style={{
              borderRadius: 31, background: '#111827',
              padding: '64px 48px', textAlign: 'center',
              position: 'relative', overflow: 'hidden',
            }}>
              <div aria-hidden style={{
                position: 'absolute', top: '-40%', left: '50%', transform: 'translateX(-50%)',
                width: '70%', height: '80%',
                background: `radial-gradient(ellipse, ${accent.color}22 0%, transparent 70%)`,
                pointerEvents: 'none',
              }}/>
              <p style={{ margin: '0 0 12px', fontSize: 12, fontWeight: 500, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#9CA3AF' }}>{tr('Get started for free')}</p>
              <h2 style={{ margin: '0 0 16px', fontSize: 'clamp(28px, 4vw, 48px)', fontWeight: 500, color: '#FFFFFF', letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                {mode === 'seeker' ? tr('Your resume is getting rejected. Fix it now.') : tr('Stop screening manually. Let Krino rank candidates.')}
              </h2>
              <p style={{ margin: '0 0 36px', fontSize: 15, color: '#9CA3AF', fontWeight: 400, lineHeight: 1.7 }}>{tr('No credit card. Takes 60 seconds. Results are instant.')}</p>
              <Link href="/auth/register" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '14px 32px', borderRadius: 9999,
                background: '#FFFFFF', color: '#111827',
                fontSize: 15, fontWeight: 500, textDecoration: 'none',
                boxShadow: 'rgba(0,0,0,0.4) 0px 12px 24px -6px, rgba(255,255,255,0.15) 0px 1px 1px 0px inset',
                transition: 'transform 150ms ease', position: 'relative', zIndex: 1,
              }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'}
              >
                {mode === 'seeker' ? tr('Analyse my resume free') : tr('Start screening free')}
                <IconArrowRight size={15} color="#111827"/>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '32px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 16,
        position: 'relative', zIndex: 1,
      }}>
        <div className="flex items-center gap-2">
          <Image src="/logo.png" alt="Krino" width={36} height={36} style={{ objectFit: 'contain' }}/>
          <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>Krino</span>
        </div>
        <div className="flex items-center gap-6">
          {['Privacy','Terms','Contact'].map(l => (
            <Link key={l} href="#" className="text-[var(--text-faint)] hover:text-[var(--text-primary)]" style={{ fontSize: 12, textDecoration: 'none', transition: 'color 150ms' }}
            >{tr(l)}</Link>
          ))}
        </div>
      </footer>

      <style>{`
        .landing-ambient-glow {
          background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,237,213,0.55) 0%, transparent 70%);
        }
        .dark .landing-ambient-glow {
          background: radial-gradient(ellipse 80% 60% at 50% 0%, rgba(59,130,246,0.10) 0%, transparent 70%);
        }
        .landing-feature-well {
          background: linear-gradient(160deg, #FAFAF9 0%, #F5F3EF 100%);
        }
        .dark .landing-feature-well {
          background: #14161c;
          border: 1px solid rgba(255,255,255,0.05);
        }
        .dark .landing-dark-card {
          background: #131620 !important;
          border: 1px solid rgba(255,255,255,0.10);
        }
        @keyframes tw-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        .tw-cursor {
          display: inline-block;
          margin-left: 2px;
          font-weight: 300;
          animation: tw-blink 0.9s ease-in-out infinite;
        }
        @media (max-width: 768px) {
          .bento-top { grid-template-columns: 1fr !important; }
          .bento-recruiter { grid-template-columns: 1fr !important; }
          .bento-recruiter > div[style*="span 2"] { grid-column: span 1 !important; }
          .social-grid { grid-template-columns: 1fr !important; }
          .testimonial-item { padding: 24px 0 !important; border-right: none !important; border-bottom: 1px solid var(--border); }
          .testimonial-item:last-child { border-bottom: none; }
          .pricing-grid { flex-direction: column !important; }
        }
        @media (max-width: 1024px) and (min-width: 769px) {
          .bento-top { grid-template-columns: repeat(2, 1fr) !important; }
          .bento-recruiter { grid-template-columns: repeat(2, 1fr) !important; }
          .bento-recruiter > div[style*="span 2"] { grid-column: span 2 !important; }
          .social-grid { grid-template-columns: 1fr 1fr !important; }
          .testimonial-item:last-child { border-right: none; grid-column: span 2; padding-top: 24px; border-top: 1px solid var(--border); }
          .pricing-grid { flex-wrap: wrap !important; }
          .pricing-grid > div { min-width: calc(50% - 6px) !important; }
        }
        @media (max-width: 480px) {
          .landing-signin { padding-left: 6px !important; padding-right: 6px !important; }
          .landing-header { padding: 0 12px !important; }
          .landing-brand-name { display: none; }
        }
        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        a { -webkit-tap-highlight-color: transparent; }
        button { -webkit-tap-highlight-color: transparent; }
      `}</style>
    </div>
  );
}
