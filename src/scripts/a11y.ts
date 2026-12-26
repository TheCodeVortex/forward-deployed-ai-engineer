/**
 * Small accessibility fixes for markup that comes from Starlight and Expressive Code.
 * Loaded on every page from the Header override (Phase 7 audit, PLAN.md).
 */

/**
 * Starlight focuses the search input when the dialog opens, but Pagefind's input is only
 * created once the search UI loads (at idle). If ⌘K is pressed before that, focus stays
 * on the dialog. Focus the input as soon as it appears, unless the reader has already
 * moved focus somewhere else.
 */
function focusSearchWhenReady(): void {
  const dialog = document.querySelector<HTMLDialogElement>('site-search dialog');
  if (!dialog || dialog.querySelector('input')) return;
  const observer = new MutationObserver(() => {
    const input = dialog.querySelector('input');
    if (!input) return;
    observer.disconnect();
    const active = document.activeElement;
    if (dialog.open && (active === dialog || active === document.body)) input.focus();
  });
  observer.observe(dialog, { childList: true, subtree: true });
}

/**
 * The search button shows "Search Ctrl K" (⌘ K on macOS) but is named only "Search".
 * Label in Name (WCAG 2.5.3) wants the visible text inside the accessible name, so the
 * name is completed from the hint once Starlight has set it for the platform. The parts
 * get spaces between them (invisible: the button and the hint are flex containers), so
 * the visible text reads "Search Ctrl K" and not "SearchCtrlK".
 */
async function nameSearchWithShortcut(): Promise<void> {
  await customElements.whenDefined('site-search');
  const button = document.querySelector('site-search button[data-open-modal]');
  const hint = button?.querySelector(':scope > kbd');
  if (!button || !hint) return;
  const keys = [...hint.querySelectorAll('kbd')];
  keys.slice(1).forEach((k) => k.before(' '));
  hint.before(' ');
  const shortcut = keys.map((k) => k.textContent?.trim()).filter(Boolean);
  if (shortcut.length) button.setAttribute('aria-label', `Search ${shortcut.join(' ')}`);
}

/**
 * Wide code blocks and tables scroll sideways. Make the ones that actually overflow
 * focusable so keyboard users can scroll them with the arrow keys (WCAG 2.1.1), and
 * leave the rest out of the tab order. Re-checked when their size changes.
 */
function makeScrollersFocusable(): void {
  const scrollers = document.querySelectorAll<HTMLElement>(
    '.sl-markdown-content pre, .sl-markdown-content table',
  );
  const update = (el: HTMLElement) => {
    if (el.scrollWidth > el.clientWidth + 1) {
      el.tabIndex = 0;
    } else if (el.hasAttribute('tabindex')) {
      el.removeAttribute('tabindex');
    }
  };
  const observer = new ResizeObserver((entries) => {
    for (const entry of entries) update(entry.target as HTMLElement);
  });
  scrollers.forEach((el) => {
    update(el);
    observer.observe(el);
  });
}

focusSearchWhenReady();
void nameSearchWithShortcut();
makeScrollersFocusable();
