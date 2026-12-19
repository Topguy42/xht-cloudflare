import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Keyboard, School, Users, UserRound } from 'lucide-react';
import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { useOptions } from '/src/utils/optionsContext';

const NAV = ['Get Started', 'Courses', 'Pricing', 'Language'];
const STATS = [
  { icon: UserRound, value: '2M+', label: 'Learners' },
  { icon: School, value: '40K+', label: 'Classrooms' },
  { icon: Users, value: '250K+', label: 'Teachers' },
];
const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];
const HOME_KEYS = ['F', 'J'];

function MiniKeyboard() {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-lg bg-slate-100 p-4">
      {KEY_ROWS.map((row, i) => (
        <div key={i} className="flex gap-1">
          {row.map((key) => (
            <span
              key={key}
              className={
                HOME_KEYS.includes(key)
                  ? 'flex h-6 w-6 items-center justify-center rounded-[5px] border border-blue-400 bg-blue-100 text-[0.55rem] font-semibold text-blue-700 shadow-[0_1px_0_#93c5fd]'
                  : 'flex h-6 w-6 items-center justify-center rounded-[5px] border border-slate-300 bg-white text-[0.55rem] font-medium text-slate-500 shadow-[0_1px_0_#cbd5e1]'
              }
            >
              {key}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function DecoyPage() {
  return (
    <div className="fixed inset-0 z-[2147483647] overflow-y-auto bg-white font-sans text-slate-800 antialiased">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-white/10 bg-[#111418] px-8 text-[0.75rem] text-white/80">
        <div className="flex items-center gap-2 text-white">
          <Keyboard size={18} />
          <span className="text-[0.95rem] font-semibold tracking-tight">KeyPath</span>
        </div>
        <nav className="flex items-center gap-7">
          {NAV.map((item) => (
            <span key={item} className="hover:text-white">
              {item}
            </span>
          ))}
          <span className="rounded-md bg-white px-4 py-1.5 font-medium text-slate-900">Log in</span>
        </nav>
      </header>

      <section className="bg-gradient-to-b from-slate-50 to-white">
        <div className="mx-auto grid max-w-5xl grid-cols-2 items-center gap-16 px-8 py-20">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_20px_50px_-20px_rgba(15,23,42,0.25)]">
            <div className="flex items-center gap-1.5 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
              <span className="ml-3 text-[0.65rem] text-slate-400">Lesson 4 · Home row</span>
            </div>
            <div className="space-y-4 p-6">
              <p className="font-mono text-[0.85rem] leading-relaxed text-slate-700">
                <span className="rounded bg-lime-200 px-1">Keep practicing each lesson</span> until
                you earn all five stars. Steady hands build steady speed over time.
                <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-blue-500" />
              </p>
              <div className="flex items-center justify-between text-[0.7rem] text-slate-400">
                <span>
                  WPM <span className="font-semibold text-slate-700">42</span>
                </span>
                <span>
                  Accuracy <span className="font-semibold text-slate-700">98%</span>
                </span>
              </div>
              <MiniKeyboard />
            </div>
          </div>

          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-blue-600">
              About the program
            </p>
            <h2 className="mt-3 text-4xl font-semibold leading-[1.15] tracking-tight text-slate-900">
              The simple, proven way to learn to type.
            </h2>
            <p className="mt-5 text-[0.95rem] leading-relaxed text-slate-600">
              Short daily lessons build accuracy first, then speed. Free for individuals and
              schools, with an optional paid tier for extra classroom tools.
            </p>
            <div className="mt-8 flex items-center gap-3">
              <span className="rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-md shadow-blue-600/25">
                Start for free
              </span>
              <span className="rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700">
                See lessons
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-[#1d4f8c] to-[#2563a6] text-white">
        <div className="mx-auto grid max-w-5xl grid-cols-3 px-8 py-12 text-center">
          {STATS.map((stat, i) => (
            <div key={stat.label} className={i > 0 ? 'border-l border-white/15' : undefined}>
              <stat.icon size={22} className="mx-auto opacity-80" />
              <div className="mt-3 text-3xl font-semibold tracking-tight">{stat.value}</div>
              <div className="mt-1 text-xs uppercase tracking-widest text-white/70">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-8 py-16">
          <div className="rounded-xl border border-slate-200 bg-white p-7">
            <h3 className="text-lg font-semibold text-slate-900">How it works</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Each lesson introduces a few keys, then gives you short drills to repeat until you hit
              the target accuracy.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-7">
            <h3 className="text-lg font-semibold text-slate-900">Do I need an account?</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              No account is required to start. Create an optional profile later to keep your
              progress across devices.
            </p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-8 py-6 text-xs text-slate-400">
          <span>© KeyPath</span>
          <span>Privacy · Terms · Contact</span>
        </div>
      </footer>
    </div>
  );
}

const siteFrameHasFocus = () =>
  [...document.querySelectorAll('iframe')].some((frame) => {
    try {
      return frame.contentDocument?.hasFocus();
    } catch {
      return false;
    }
  });

export default function TabBlackout() {
  const { options } = useOptions();
  const enabled = options.tabBlackout ?? true;
  const covered = loaderStore((state) => state.covered);
  const setCovered = loaderStore((state) => state.setCovered);

  useEffect(() => {
    if (!enabled) {
      setCovered(false);
      return;
    }

    // Focus moving into a site frame also blurs the parent window; only cover when it leaves the site.
    const onBlur = () => {
      setTimeout(() => {
        if (!siteFrameHasFocus()) setCovered(true);
      }, 0);
    };
    const uncover = () => setCovered(false);
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') setCovered(true);
      else uncover();
    };

    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', uncover);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', uncover);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, setCovered]);

  if (!enabled || !covered) return null;

  return createPortal(<DecoyPage />, document.body);
}
