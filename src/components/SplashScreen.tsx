import { useEffect, useState } from 'react';

export function SplashScreen() {
  const [isLeaving, setIsLeaving] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const visibleDuration = prefersReducedMotion ? 180 : 1150;
    const exitDuration = prefersReducedMotion ? 40 : 320;

    const leaveTimer = window.setTimeout(() => {
      setIsLeaving(true);
    }, visibleDuration);
    const hideTimer = window.setTimeout(() => {
      setIsHidden(true);
    }, visibleDuration + exitDuration);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (isHidden) return null;

  return (
    <div
      className={`splash-screen${isLeaving ? ' splash-screen--leaving' : ''}`}
      role="presentation"
      aria-label="HayWey"
    >
      <div className="splash-glow" aria-hidden="true" />
      <div className="splash-mark" aria-hidden="true">
        <img
          src={`${import.meta.env.BASE_URL}icon.svg?v=20261207`}
          width="104"
          height="104"
          alt=""
        />
        <span className="splash-sweep" />
      </div>
      <div className="splash-brand">HayWey</div>
    </div>
  );
}
