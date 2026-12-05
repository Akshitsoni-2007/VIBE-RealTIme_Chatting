import { useTheme } from "../context/ThemeContext";

const SunIcon = () => (
  <svg
    className="h-[18px] w-[18px] transition-transform duration-200 group-hover:rotate-12"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M12 3v1.5m0 15V21m9-9h-1.5M4.5 12H3m15.364 6.364l-1.06-1.06M6.697 6.697l-1.06-1.06m12.727 0l-1.06 1.06M6.697 17.303l-1.06 1.06M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
    />
  </svg>
);

const MoonIcon = () => (
  <svg
    className="h-[18px] w-[18px] transition-transform duration-200 group-hover:-rotate-12"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.8}
      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
    />
  </svg>
);

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? "Switch to dark mode" : "Switch to light mode"}
      aria-pressed={isLight}
      title={isLight ? "Switch to dark mode" : "Switch to light mode"}
      className="group inline-flex h-9 w-9 items-center justify-center rounded-full border border-line-strong bg-ink-850/90 text-accent-300 shadow-sm backdrop-blur-md transition-all duration-200 hover:border-accent-500/60 hover:bg-ink-800 hover:text-mist-50 active:scale-95"
    >
      {isLight ? <SunIcon /> : <MoonIcon />}
    </button>
  );
};

export default ThemeToggle;