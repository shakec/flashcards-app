# Requirements

- App supports multiple decks. Each deck has cards with front/back text.
- Create, edit, delete decks and cards.
- Study mode: flip cards, next/previous, shuffle.
- Search/filter within a deck by keyword.
- Persist data using LocalStorage (decks, cards, last active deck).

## Base UI & Layout
- Responsive layout uses CSS variables and a grid with a fixed-width desktop sidebar, fluid main area, and mobile stack without horizontal overflow.
- Support light and dark system color preferences and an accessible manual theme toggle that persists the user's override; follow the system preference until overridden.
- Provide visible keyboard focus styles for links and buttons.
- Include a "New Deck" button in the deck sidebar.
- Each deck view includes its title, search/shuffle/New Card toolbar, front/back card display, and previous/next/flip controls.
- Visually and accessibly highlight the selected deck; provide brief usage instructions in the footer.
- Clean, readable UI.

## Deck CRUD (Create/Read/Update/Delete)
- Implement a deck-name modal for creating and renaming decks.
- Keep deck state in memory while the app runs and persist it to versioned LocalStorage.
- Require a non-empty trimmed name.
- Trap keyboard focus in the modal, close on Escape, and return focus to the opener when it closes.
- Add deck to sidebar; select to switch active deck.
- Place rename and delete actions beside the selected deck title, outside the sidebar navigation.
- Edit deck name and delete deck (confirm dialog).

## Card CRUD + Flip Animation
- “New Card” button opens modal with “Front” and “Back” fields.
- Keep cards in the in-memory deck array while the app runs and persist them with their deck.
- List/preview cards in the deck and cycle through them in Study mode.
- Implement create, edit, and delete card actions with delegated events and unique `cardId` values.
- Trap modal focus, close on Escape, and return focus to the opener.
- Apply a CSS 3D flip animation to `.card` when `.is-flipped` is toggled.

## Study Mode + Navigation
- Buttons: Flip, Previous, Next, Shuffle.
- Entering study mode selects the requested deck, resets its card index, and renders its current card.
- Keyboard support while studying: Space (flip), ArrowLeft/Right (previous/next).
- Exiting study mode removes its keyboard listener; switching decks also ends the active study session.
- Optionally randomize order per session.

## Persistence & Search
- Implement versioned `loadState()` and `saveState()` helpers in `utils/storage.js`.
- Safely fall back to the starter state and report invalid or unreadable stored data.
- Restore state on reload (including last active deck).
- Debounce case-insensitive front/back search in the active deck by 300ms and show the match count.
- Limit study navigation to matching cards while a search is active.

## QA & Polish
- Accessibility: labels on inputs; buttons have discernible text; visible focus styles.
- Provide a skip link to the main content and correctly labeled semantic landmarks.
- Keep labelable controls outside other labels; expose changing search/card status accessibly.
- Preserve or deliberately move keyboard focus after selection, deletion, modal close, and empty-state actions.
- Empty states use decorative, screen-reader-hidden icons with clear headings, instructions, and relevant actions for no decks, empty decks, and no search matches.
- Empty-state and study controls are unavailable when their action cannot be performed.
- Error handling: invalid inputs, empty deck name, etc.
- Basic theming: CSS variables; prefers dark mode.