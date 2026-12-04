const FOCUS_TARGET_SELECTORS = {
    selector: '[data-archive-context-selector]',
    toggle: '[data-archive-context-toggle]',
};

function isVisible(element: HTMLElement): boolean {
    const styles = window.getComputedStyle(element);
    const rect = element.getBoundingClientRect();

    return (
        styles.display !== 'none' &&
        styles.visibility !== 'hidden' &&
        rect.width > 0 &&
        rect.height > 0 &&
        element.getClientRects().length > 0
    );
}

/** Moves the focus between the toggle of the context panel and its widget selector. */
export function focusContextPanelTarget(target: keyof typeof FOCUS_TARGET_SELECTORS): boolean {
    const element = Array.from(document.querySelectorAll<HTMLElement>(FOCUS_TARGET_SELECTORS[target])).find(
        (candidate) =>
            isVisible(candidate) && !candidate.closest('[inert], [aria-hidden="true"]') && !candidate.matches(':disabled'),
    );

    element?.focus();
    return element != null && document.activeElement === element;
}
