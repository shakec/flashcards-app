export function attachModalFocus(dialog) {
    const activeElement = document.activeElement;
    const opener = activeElement instanceof HTMLElement &&
        activeElement.matches('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ? activeElement
        : null;
    const openerFocusKey = opener?.dataset.focusKey;

    dialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            dialog.close();
            return;
        }

        if (event.key !== "Tab") {
            return;
        }

        const focusableElements = [...dialog.querySelectorAll(
            'input:not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
        )].filter((element) =>
            element instanceof HTMLElement &&
            !element.matches("[hidden], [aria-hidden='true'], :disabled") &&
            element.getClientRects().length > 0
        );
        const first = focusableElements[0];
        const last = focusableElements[focusableElements.length - 1];

        if (!first || !last) {
            event.preventDefault();
            dialog.focus();
        } else if (!dialog.contains(document.activeElement)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
        } else if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    });

    dialog.addEventListener("close", () => {
        window.setTimeout(() => {
            if (opener?.isConnected && !opener.matches(":disabled")) {
                opener.focus();
                return;
            }

            const replacementOpener = openerFocusKey
                ? [...document.querySelectorAll("[data-focus-key]")]
                    .find((element) => element.dataset.focusKey === openerFocusKey)
                : null;
            if (replacementOpener instanceof HTMLElement) {
                replacementOpener.focus();
                return;
            }

            const fallback = document.querySelector('.deck-link[aria-current="page"]')
                ?? document.querySelector("#new-card-button:not(:disabled)")
                ?? document.querySelector("#new-deck-button");
            fallback?.focus();
        }, 0);
    }, { once: true });
}
