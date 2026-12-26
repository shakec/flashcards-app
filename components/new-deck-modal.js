export function openDeckNameModal({
    title = "New Deck",
    submitLabel = "Create deck",
    initialName = ""
} = {}) {
    return new Promise((resolve) => {
        const activeElement = document.activeElement;
        const opener = activeElement instanceof HTMLElement &&
            activeElement.matches('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
            ? activeElement
            : null;
        const openerFocusKey = opener?.dataset.focusKey;
        const dialog = document.createElement("dialog");
        dialog.className = "deck-dialog";
        dialog.setAttribute("aria-labelledby", "deck-dialog-title");
        dialog.innerHTML = `
            <form class="deck-dialog-form">
                <h2 id="deck-dialog-title"></h2>
                <label for="deck-name-input">Deck name</label>
                <input id="deck-name-input" name="deckName" type="text" maxlength="80" required autofocus>
                <div class="deck-dialog-actions">
                    <button class="tool-button" type="button" data-cancel>Cancel</button>
                    <button class="tool-button primary" type="submit"></button>
                </div>
            </form>
        `;

        const form = dialog.querySelector("form");
        const nameInput = dialog.querySelector("#deck-name-input");
        const cancelButton = dialog.querySelector("[data-cancel]");
        const submitButton = dialog.querySelector('button[type="submit"]');

        dialog.querySelector("#deck-dialog-title").textContent = title;
        submitButton.textContent = submitLabel;
        nameInput.value = initialName;

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const name = nameInput.value.trim();
            if (!name) {
                nameInput.setCustomValidity("Enter a deck name.");
                nameInput.reportValidity();
                return;
            }
            dialog.close(name);
        });

        nameInput.addEventListener("input", () => nameInput.setCustomValidity(""));
        cancelButton.addEventListener("click", () => dialog.close());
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
                'input:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
            )];
            const first = focusableElements[0];
            const last = focusableElements[focusableElements.length - 1];

            if (!dialog.contains(document.activeElement)) {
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
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) {
                dialog.close();
            }
        });
        dialog.addEventListener("close", () => {
            const name = dialog.returnValue.trim();
            dialog.remove();
            resolve(name || null);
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
                    ?? document.querySelector("#new-deck-button");
                fallback?.focus();
            }, 0);
        }, { once: true });

        document.body.append(dialog);
        dialog.showModal();
        nameInput.focus();
    });
}
