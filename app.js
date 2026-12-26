import { openDeckNameModal } from "./components/new-deck-modal.js";

const DEFAULT_DECKS = [{
    id: "getting-started",
    name: "Getting Started",
    cards: [{
        id: "welcome-card",
        front: "What would you like to learn?",
        back: "Your answer goes here."
    }]
}];

const deckList = document.querySelector("#deck-list");
const newDeckButton = document.querySelector("#new-deck-button");
const deckTitle = document.querySelector("#deck-title");
const frontText = document.querySelector("#card-front");
const backText = document.querySelector("#card-back");
const appStatus = document.querySelector("#app-status");

let decks = DEFAULT_DECKS.map((deck) => ({
    ...deck,
    cards: deck.cards.map((card) => ({ ...card }))
}));
let activeDeckId = decks[0]?.id ?? null;

function renderDeckList() {
    deckList.replaceChildren();

    for (const deck of decks) {
        const item = document.createElement("li");
        item.className = "deck-item";

        const link = document.createElement("a");
        link.className = "deck-link";
        link.href = "#cards";
        link.textContent = deck.name;
        if (deck.id === activeDeckId) {
            link.setAttribute("aria-current", "page");
        }
        link.addEventListener("click", (event) => {
            event.preventDefault();
            selectDeck(deck.id);
        });

        const actions = document.createElement("div");
        actions.className = "deck-actions";

        const renameButton = document.createElement("button");
        renameButton.className = "deck-action";
        renameButton.type = "button";
        renameButton.textContent = "Rename";
        renameButton.dataset.focusKey = `rename-deck-${deck.id}`;
        renameButton.setAttribute("aria-label", `Rename ${deck.name}`);
        renameButton.addEventListener("click", () => {
            void renameDeck(deck.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "deck-action";
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete ${deck.name}`);
        deleteButton.addEventListener("click", () => deleteDeck(deck.id));

        actions.append(renameButton, deleteButton);
        item.append(link, actions);
        deckList.append(item);
    }
}

function renderDeckView() {
    const deck = decks.find((item) => item.id === activeDeckId);
    if (!deck) {
        deckTitle.textContent = "No deck selected";
        frontText.textContent = "Create a deck to get started.";
        backText.textContent = "Cards will appear here.";
        return;
    }

    deckTitle.textContent = deck.name;
    const firstCard = deck.cards[0];
    frontText.textContent = firstCard?.front ?? "This deck does not have any cards yet.";
    backText.textContent = firstCard?.back ?? "Add a card to start studying.";
}

function render() {
    renderDeckList();
    renderDeckView();
}

function saveAndRender(statusMessage) {
    render();
    appStatus.textContent = statusMessage;
}

function selectDeck(deckId) {
    if (!decks.some((deck) => deck.id === deckId)) {
        return;
    }
    activeDeckId = deckId;
    const deck = decks.find((item) => item.id === activeDeckId);
    saveAndRender(`Selected ${deck.name}.`);
}

async function createDeck() {
    const name = await openDeckNameModal();
    if (name === null) {
        return;
    }

    const deck = {
        id: crypto.randomUUID(),
        name,
        cards: []
    };
    decks = [...decks, deck];
    activeDeckId = deck.id;
    saveAndRender(`Created ${name}.`);
}

async function renameDeck(deckId) {
    const deck = decks.find((item) => item.id === deckId);
    if (!deck) {
        return;
    }

    const name = await openDeckNameModal({
        title: "Rename Deck",
        submitLabel: "Save changes",
        initialName: deck.name
    });
    if (name === null) {
        return;
    }

    deck.name = name;
    saveAndRender(`Renamed deck to ${name}.`);
}

function deleteDeck(deckId) {
    const deck = decks.find((item) => item.id === deckId);
    if (!deck || !window.confirm(`Delete "${deck.name}" and its cards? This cannot be undone.`)) {
        return;
    }

    decks = decks.filter((item) => item.id !== deckId);
    if (activeDeckId === deckId) {
        activeDeckId = decks[0]?.id ?? null;
    }
    saveAndRender(`Deleted ${deck.name}.`);
}

newDeckButton.addEventListener("click", () => {
    void createDeck();
});

render();