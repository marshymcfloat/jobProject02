import { useEffect, useCallback } from 'react';

let lenisInstance: any = null;

export const setLenisInstance = (lenis: any) => {
  lenisInstance = lenis;
};

export const getLenisInstance = () => lenisInstance;

export const useLockScroll = (isLocked: boolean) => {
  useEffect(() => {
    if (isLocked) {
      lenisInstance?.stop();
      document.body.style.overflow = 'hidden';
    } else {
      lenisInstance?.start();
      document.body.style.overflow = '';
    }

    return () => {
      lenisInstance?.start();
      document.body.style.overflow = '';
    };
  }, [isLocked]);
};

export const scrollToTarget = (targetId: string, offset = 100) => {
  const element = document.getElementById(targetId);

  if (!element) {
    // Element not in DOM — navigate to home with hash, scroll after mount
    if (window.location.pathname !== '/') {
      window.location.href = `/#${targetId}`;
    }
    return;
  }

  const y = element.getBoundingClientRect().top + window.scrollY - offset;

  if (lenisInstance) {
    lenisInstance.scrollTo(y, { duration: 1.2 });
  } else {
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
};
