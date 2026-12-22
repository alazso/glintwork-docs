'use client';

import { useLayoutEffect } from 'react';
import { useSidebar } from 'fumadocs-ui/components/sidebar/base';

/**
 * While the mobile menu of the docs layout is open, moves the focus to its close button and makes the
 * rest of the layout inert, so the focus stays in the menu. When the menu closes with the focus inside,
 * the focus returns to the element that had it before. Renders nothing.
 */
export function MobileMenuFocus() {
  const { open, mode } = useSidebar();

  // A layout effect: its cleanup runs before the closing animation of the menu can end.
  useLayoutEffect(() => {
    if (!open || mode !== 'drawer') return;
    const menu = document.getElementById('nd-sidebar-mobile');
    if (!menu?.parentElement) return;

    const origin = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    menu.querySelector<HTMLElement>('[aria-controls="nd-sidebar-mobile"]')?.focus();
    // The overlay carries data-state and closes the menu on a click, which an inert element does not receive.
    const rest = [...menu.parentElement.children].filter(
      (element) => element !== menu && !element.hasAttribute('data-state'),
    );
    for (const element of rest) element.setAttribute('inert', '');

    return () => {
      for (const element of rest) element.removeAttribute('inert');
      // After a commit, React puts the focus back where it was before the commit, so the focus moves once the commit is over.
      queueMicrotask(() => {
        if (menu.contains(document.activeElement)) origin?.focus();
      });
    };
  }, [open, mode]);

  return null;
}
