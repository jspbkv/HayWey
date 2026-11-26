import { AuthUser } from '../types/cinema';
import { TranslationStrings } from '../i18n/translations';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  user: AuthUser | null;
  t: TranslationStrings;
  onOpenProfile: () => void;
  onSelectSection: (sectionId: string) => void;
}

export function Navbar({
  user,
  t,
  onOpenProfile,
  onSelectSection,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-16 bg-white/75 dark:bg-black/75 backdrop-blur-xl border-b border-black/[0.08] dark:border-white/[0.08] transition-colors duration-200">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onSelectSection('hero');
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-[#141416] dark:text-[#F5F5F7] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] rounded-md"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1.5"
              y="1.5"
              width="25"
              height="25"
              rx="7.5"
              className="fill-[#141416] dark:fill-white/[0.08] stroke-black/[0.12] dark:stroke-white/[0.16]"
              strokeWidth="1.2"
            />
            <path
              d="M7.5 8.5V19.5M12.5 8.5V14M12.5 14H15.5M12.5 14V19.5"
              stroke="#E5A93C"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M17.2 10.2L21.5 14L17.2 17.8V10.2Z"
              fill="#F5F5F7"
            />
          </svg>
          <span>{t.brand}</span>
        </a>

        <nav
          aria-label="Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#5C5D66] dark:text-[#9899A2]"
        >
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('hero');
            }}
            className="hover:text-[#141416] dark:hover:text-[#F5F5F7] transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#C78516]/70 dark:decoration-[#E5A93C]/70"
          >
            {t.nav.home}
          </a>
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('movie');
            }}
            className="hover:text-[#141416] dark:hover:text-[#F5F5F7] transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#C78516]/70 dark:decoration-[#E5A93C]/70"
          >
            {t.nav.movies}
          </a>
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('trailer');
            }}
            className="hover:text-[#141416] dark:hover:text-[#F5F5F7] transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#C78516]/70 dark:decoration-[#E5A93C]/70"
          >
            {t.nav.trailers}
          </a>
          <a
            href="#catalog"
            onClick={(e) => {
              e.preventDefault();
              onSelectSection('upcoming');
            }}
            className="hover:text-[#141416] dark:hover:text-[#F5F5F7] transition-colors duration-150 whitespace-nowrap shrink-0 hover:underline underline-offset-8 decoration-[#C78516]/70 dark:decoration-[#E5A93C]/70"
          >
            {t.nav.upcoming}
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton t={t} variant="compact" />
          <button
            type="button"
            onClick={onOpenProfile}
            className="min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium bg-black/[0.05] hover:bg-black/[0.1] dark:bg-white/[0.08] dark:hover:bg-white/[0.14] border border-black/[0.09] dark:border-white/[0.12] text-[#141416] dark:text-[#F5F5F7] backdrop-blur-md transition-colors duration-150 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C78516] dark:focus-visible:ring-[#E5A93C] cursor-pointer"
          >
            {user ? user.fullName : t.nav.signIn}
          </button>
        </div>
      </div>
    </header>
  );
}
