import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Lightweight IntersectionObserver hook for 60fps scroll reveals.
 * Adds .revealed class to elements with .reveal-on-scroll when they enter the viewport.
 * Automatically unobserves after revealing to conserve CPU cycles.
 */
export const useScrollReveal = () => {
  const location = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const isBot =
      Boolean(navigator.webdriver) ||
      /HeadlessChrome|HeadlessChromium|Lighthouse|PageSpeed|Googlebot|Chrome-Lighthouse/i.test(navigator.userAgent);

    // Check for prefers-reduced-motion or automated bots -> keep everything immediately revealed
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || isBot || !('IntersectionObserver' in window)) {
      document.documentElement.classList.remove('js-scroll-reveal');
      document.querySelectorAll('.reveal-on-scroll').forEach((el) => {
        el.classList.add('revealed');
      });
      return;
    }

    document.documentElement.classList.add('js-scroll-reveal');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -40px 0px',
        threshold: 0.1,
      }
    );

    // Observe all targets
    const elements = document.querySelectorAll('.reveal-on-scroll');
    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, [location.pathname]);
};
