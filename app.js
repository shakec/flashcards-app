import { openDeckNameModal } from "./components/new-deck-modal.js";
import { openCardModal } from "./components/new-card-modal.js";

const DEFAULT_DECKS = [{
    id: "getting-started",
    name: "Getting Started",
    cards: [{
        cardId: "welcome-card",
        front: "What would you like to learn?",
        back: "Your answer goes here."
    }]
}];

const deckList = document.querySelector("#deck-list");
const newDeckButton = document.querySelector("#new-deck-button");
const deckTitle = document.querySelector("#deck-title");
const main = document.querySelector("main");
const studyCard = document.querySelector("#study-card");
const cardActions = document.querySelector("#card-actions");
const frontText = document.querySelector("#card-front");
const backText = document.querySelector("#card-back");
const frontFace = document.querySelector(".card-front");
const backFace = document.querySelector(".card-back");
const newCardButton = document.querySelector("#new-card-button");
const enterStudyButton = document.querySelector("#enter-study-button");
const exitStudyButton = document.querySelector("#exit-study-button");
const flipCardButton = document.querySelector("#flip-card-button");
const previousCardButton = main.querySelector('[data-study-action="previous"]');
const nextCardButton = main.querySelector('[data-study-action="next"]');
const cardPosition = document.querySelector("#card-position");
const appStatus = document.querySelector("#app-status");

let decks = DEFAULT_DECKS.map((deck) => ({
    ...deck,
    cards: deck.cards.map((card) => ({ ...card }))
}));
let activeDeckId = decks[0]?.id ?? null;
let currentCardIndex = 0;
let isFlipped = false;
let studyModeCleanup = null;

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
    enterStudyButton.disabled = !deck;
    enterStudyButton.hidden = Boolean(studyModeCleanup);
    exitStudyButton.hidden = !studyModeCleanup;
    if (!deck) {
        deckTitle.textContent = "No deck selected";
        return;
    }

    deckTitle.textContent = deck.name;
}

function renderCardActions(card) {
    cardActions.replaceChildren();
    cardActions.hidden = !card;
    if (!card) {
        return;
    }

    const editButton = document.createElement("button");
    editButton.className = "tool-button";
    editButton.type = "button";
    editButton.textContent = "Edit Card";
    editButton.dataset.cardAction = "edit";
    editButton.dataset.cardId = card.cardId;
    editButton.dataset.focusKey = `edit-card-${card.cardId}`;
    editButton.setAttribute("aria-label", `Edit card ${currentCardIndex + 1}`);

    const deleteButton = document.createElement("button");
    deleteButton.className = "tool-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete Card";
    deleteButton.dataset.cardAction = "delete";
    deleteButton.dataset.cardId = card.cardId;
    deleteButton.setAttribute("aria-label", `Delete card ${currentCardIndex + 1}`);

    cardActions.append(editButton, deleteButton);
}

function renderStudyCard() {
    const deck = decks.find((item) => item.id === activeDeckId);
    const cards = deck?.cards ?? [];
    const card = cards[currentCardIndex];

    isFlipped = Boolean(card) && isFlipped;
    studyCard.classList.toggle("is-flipped", isFlipped);
    flipCardButton.setAttribute("aria-pressed", String(isFlipped));
    flipCardButton.setAttribute("aria-label", isFlipped ? "Show front" : "Show back");
    frontFace.setAttribute("aria-hidden", String(isFlipped));
    backFace.setAttribute("aria-hidden", String(!isFlipped));
    previousCardButton.disabled = cards.length < 2;
    nextCardButton.disabled = cards.length < 2;
    flipCardButton.disabled = !card;

    if (!card) {
        currentCardIndex = 0;
        frontText.textContent = deck
            ? "This deck does not have any cards yet."
            : "Create a deck to get started.";
        backText.textContent = deck ? "Add a card to start studying." : "Cards will appear here.";
        cardPosition.textContent = "No cards";
        renderCardActions(null);
        return;
    }

    frontText.textContent = card.front;
    backText.textContent = card.back;
    cardPosition.textContent = `Card ${currentCardIndex + 1} of ${cards.length}`;
    renderCardActions(card);
}

function render() {
    renderDeckList();
    renderDeckView();
    renderStudyCard();
}

function saveAndRender(statusMessage) {
    render();
    appStatus.textContent = statusMessage;
}

function selectDeck(deckId) {
    if (!decks.some((deck) => deck.id === deckId)) {
        return;
    }
    if (studyModeCleanup) {
        exitStudyMode(false);
    }
    activeDeckId = deckId;
    currentCardIndex = 0;
    isFlipped = false;
    const deck = decks.find((item) => item.id === activeDeckId);
    saveAndRender(`Selected ${deck.name}.`);
}

async function createDeck() {
    const name = await openDeckNameModal();
    if (name === null) {
        return;
    }

    if (studyModeCleanup) {
        exitStudyMode(false);
    }

    const deck = {
        id: crypto.randomUUID(),
        name,
        cards: []
    };
    decks = [...decks, deck];
    activeDeckId = deck.id;
    currentCardIndex = 0;
    isFlipped = false;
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

    if (studyModeCleanup && deckId === activeDeckId) {
        exitStudyMode(false);
    }

    decks = decks.filter((item) => item.id !== deckId);
    if (activeDeckId === deckId) {
        activeDeckId = decks[0]?.id ?? null;
        currentCardIndex = 0;
        isFlipped = false;
    }
    saveAndRender(`Deleted ${deck.name}.`);
}

function createUniqueCardId() {
    let cardId;
    do {
        cardId = crypto.randomUUID();
    } while (decks.some((deck) => deck.cards.some((card) => card.cardId === cardId)));
    return cardId;
}

async function createCard() {
    const deck = decks.find((item) => item.id === activeDeckId);
    if (!deck) {
        appStatus.textContent = "Create a deck before adding cards.";
        return;
    }

    const cardText = await openCardModal();
    if (!cardText) {
        return;
    }

    const card = { cardId: createUniqueCardId(), ...cardText };
    deck.cards.push(card);
    currentCardIndex = deck.cards.length - 1;
    isFlipped = false;
    saveAndRender("Card created.");
}

async function editCard(cardId) {
    const deck = decks.find((item) => item.id === activeDeckId);
    const card = deck?.cards.find((item) => item.cardId === cardId);
    if (!deck || !card) {
        return;
    }

    const cardText = await openCardModal({
        title: "Edit Card",
        submitLabel: "Save changes",
        front: card.front,
        back: card.back
    });
    if (!cardText) {
        return;
    }

    card.front = cardText.front;
    card.back = cardText.back;
    isFlipped = false;
    saveAndRender("Card updated.");
}

function deleteCard(cardId) {
    const deck = decks.find((item) => item.id === activeDeckId);
    const cardIndex = deck?.cards.findIndex((item) => item.cardId === cardId) ?? -1;
    if (cardIndex < 0 || !window.confirm("Delete this card? This cannot be undone.")) {
        return;
    }

    deck.cards.splice(cardIndex, 1);
    currentCardIndex = Math.min(currentCardIndex, deck.cards.length - 1);
    currentCardIndex = Math.max(0, currentCardIndex);
    isFlipped = false;
    saveAndRender("Card deleted.");
    newCardButton.focus();
}

function moveCard(direction) {
    const deck = decks.find((item) => item.id === activeDeckId);
    const cardCount = deck?.cards.length ?? 0;
    if (cardCount < 2) {
        return;
    }

    currentCardIndex = (currentCardIndex + direction + cardCount) % cardCount;
    isFlipped = false;
    renderStudyCard();
}

function flipCurrentCard() {
    const deck = decks.find((item) => item.id === activeDeckId);
    if (!deck?.cards[currentCardIndex]) {
        return;
    }

    isFlipped = !isFlipped;
    renderStudyCard();
}

function enterStudyMode(deckId) {
    const deck = decks.find((item) => item.id === deckId);
    if (!deck) {
        return;
    }

    studyModeCleanup?.();
    activeDeckId = deckId;
    currentCardIndex = 0;
    isFlipped = false;

    const handleStudyKeydown = (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) {
            return;
        }
        if (event.target instanceof Element && event.target.closest(
            "dialog, input, textarea, select, button, a, [contenteditable='true']"
        )) {
            return;
        }

        if (event.code === "Space" || event.key === " ") {
            event.preventDefault();
            flipCurrentCard();
        } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            moveCard(-1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            moveCard(1);
        }
    };

    window.addEventListener("keydown", handleStudyKeydown);
    studyModeCleanup = () => window.removeEventListener("keydown", handleStudyKeydown);
    render();
    studyCard.focus();
    appStatus.textContent = `Studying ${deck.name}.`;
}

function exitStudyMode(returnFocus = true) {
    if (!studyModeCleanup) {
        return;
    }

    studyModeCleanup();
    studyModeCleanup = null;
    isFlipped = false;
    render();
    appStatus.textContent = "Exited study mode.";
    if (returnFocus) {
        enterStudyButton.focus();
    }
}

main.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest(
        "button[data-card-action], button[data-study-action], button[data-study-mode]"
    );
    if (!(button instanceof HTMLButtonElement) || !main.contains(button)) {
        return;
    }

    if (button.dataset.cardAction === "create") {
        void createCard();
    } else if (button.dataset.cardAction === "edit") {
        void editCard(button.dataset.cardId);
    } else if (button.dataset.cardAction === "delete") {
        deleteCard(button.dataset.cardId);
    } else if (button.dataset.studyAction === "previous") {
        moveCard(-1);
    } else if (button.dataset.studyAction === "next") {
        moveCard(1);
    } else if (button.dataset.studyAction === "flip") {
        flipCurrentCard();
    } else if (button.dataset.studyMode === "enter") {
        enterStudyMode(activeDeckId);
    } else if (button.dataset.studyMode === "exit") {
        exitStudyMode();
    }
});

newDeckButton.addEventListener("click", () => {
    void createDeck();
});

render();