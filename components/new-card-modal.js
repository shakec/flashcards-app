import { attachModalFocus } from "./modal-focus.js";

export function openCardModal({
    title = "New Card",
    submitLabel = "Create card",
    front = "",
    back = ""
} = {}) {
    return new Promise((resolve) => {
        const dialog = document.createElement("dialog");
        dialog.className = "deck-dialog";
        dialog.setAttribute("aria-labelledby", "card-dialog-title");
        dialog.innerHTML = `
            <form class="deck-dialog-form">
                <h2 id="card-dialog-title"></h2>
                <label for="card-front-input">Front</label>
                <textarea id="card-front-input" name="front" required></textarea>
                <label for="card-back-input">Back</label>
                <textarea id="card-back-input" name="back" required></textarea>
                <div class="deck-dialog-actions">
                    <button class="toggle-button" type="button" data-cancel>Cancel</button>
                    <button class="toggle-button primary" type="submit"></button>
                </div>
            </form>
        `;

        const form = dialog.querySelector("form");
        const frontInput = dialog.querySelector("#card-front-input");
        const backInput = dialog.querySelector("#card-back-input");
        const cancelButton = dialog.querySelector("[data-cancel]");
        const submitButton = dialog.querySelector('button[type="submit"]');
        let cardText = null;

        dialog.querySelector("#card-dialog-title").textContent = title;
        submitButton.textContent = submitLabel;
        frontInput.value = front;
        backInput.value = back;

        form.addEventListener("submit", (event) => {
            event.preventDefault();
            const trimmedFront = frontInput.value.trim();
            const trimmedBack = backInput.value.trim();
            if (!trimmedFront) {
                frontInput.setCustomValidity("Enter the front of the card.");
                frontInput.reportValidity();
                return;
            }
            if (!trimmedBack) {
                backInput.setCustomValidity("Enter the back of the card.");
                backInput.reportValidity();
                return;
            }

            cardText = { front: trimmedFront, back: trimmedBack };
            dialog.close();
        });

        frontInput.addEventListener("input", () => frontInput.setCustomValidity(""));
        backInput.addEventListener("input", () => backInput.setCustomValidity(""));
        cancelButton.addEventListener("click", () => dialog.close());
        attachModalFocus(dialog);
        dialog.addEventListener("close", () => {
            dialog.remove();
            resolve(cardText);
        }, { once: true });

        document.body.append(dialog);
        dialog.showModal();
        frontInput.focus();
    });
}
