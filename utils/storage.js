const STORAGE_KEY = "flashcards.state";
const STORAGE_VERSION = 1;

function createDefaultState() {
    return {
        decks: [{
            id: "getting-started",
            name: "Getting Started",
            cards: [{
                cardId: "welcome-card",
                front: "What would you like to learn?",
                back: "Your answer goes here."
            }]
        }],
        activeDeckId: "getting-started"
    };
}

function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isValidState(state) {
    if (!isRecord(state) || !Array.isArray(state.decks)) {
        return false;
    }

    const deckIds = new Set();
    const cardIds = new Set();
    for (const deck of state.decks) {
        if (
            !isRecord(deck) ||
            typeof deck.id !== "string" ||
            !deck.id ||
            deckIds.has(deck.id) ||
            typeof deck.name !== "string" ||
            !deck.name.trim() ||
            !Array.isArray(deck.cards)
        ) {
            return false;
        }
        deckIds.add(deck.id);

        for (const card of deck.cards) {
            if (
                !isRecord(card) ||
                typeof card.cardId !== "string" ||
                !card.cardId ||
                cardIds.has(card.cardId) ||
                typeof card.front !== "string" ||
                typeof card.back !== "string"
            ) {
                return false;
            }
            cardIds.add(card.cardId);
        }
    }

    return state.activeDeckId === null ||
        (typeof state.activeDeckId === "string" && deckIds.has(state.activeDeckId));
}

export function loadState() {
    let serializedState;
    try {
        serializedState = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
        console.error("Unable to read flashcard state. Using the starter state.", error);
        return createDefaultState();
    }

    if (serializedState === null) {
        return createDefaultState();
    }

    let savedState;
    try {
        savedState = JSON.parse(serializedState);
    } catch (error) {
        console.error("Saved flashcard state is invalid JSON. Using the starter state.", error);
        return createDefaultState();
    }

    if (
        !isRecord(savedState) ||
        savedState.version !== STORAGE_VERSION ||
        !isValidState(savedState.state)
    ) {
        console.error("Saved flashcard state has an unsupported version or format. Using the starter state.");
        return createDefaultState();
    }

    return savedState.state;
}

export function saveState(state) {
    if (!isValidState(state)) {
        console.error("Refusing to save invalid flashcard state.");
        return false;
    }

    let serializedState;
    try {
        serializedState = JSON.stringify({ version: STORAGE_VERSION, state });
    } catch (error) {
        console.error("Unable to serialize flashcard state.", error);
        return false;
    }

    try {
        window.localStorage.setItem(STORAGE_KEY, serializedState);
        return true;
    } catch (error) {
        console.error("Unable to save flashcard state.", error);
        return false;
    }
}
