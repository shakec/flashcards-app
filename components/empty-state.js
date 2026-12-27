const iconPaths = {
    decks: [
        "M4 15 24 5l20 10-20 10L4 15Z",
        "m8 21 16 12 16-12",
        "m8 29 16 12 16-12"
    ],
    cards: [
        "M13 8h26a3 3 0 0 1 3 3v25a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3Z",
        "M7 34H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3h26"
    ],
    search: [
        "M30 20a10 10 0 1 0-20 0 10 10 0 0 0 20 0Z",
        "m28 28 12 12"
    ]
};

function createIcon(name) {
    const paths = iconPaths[name];
    if (!paths) {
        throw new Error(`Unknown empty-state icon: ${name}`);
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");

    for (const pathData of paths) {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathData);
        svg.append(path);
    }
    return svg;
}

export function createEmptyState({ icon, title, description, actionLabel, actionFocusKey, onAction }) {
    const state = document.createElement("section");
    state.className = "empty-state";
    state.setAttribute("aria-labelledby", "empty-state-title");

    const iconElement = createIcon(icon);
    iconElement.classList.add("empty-state-icon");

    const heading = document.createElement("h3");
    heading.id = "empty-state-title";
    heading.textContent = title;

    const instructions = document.createElement("p");
    instructions.textContent = description;
    state.append(iconElement, heading, instructions);

    if (actionLabel && onAction) {
        const action = document.createElement("button");
        action.className = "toggle-button primary";
        action.type = "button";
        action.textContent = actionLabel;
        if (actionFocusKey) {
            action.dataset.focusKey = actionFocusKey;
        }
        action.addEventListener("click", onAction);
        state.append(action);
    }

    return state;
}
