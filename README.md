## Where AI saved time.
- Though I couldn't complete the lab in the 2 hour timeframe; the AI did save me time with most of the structure, build, and functionality. 
- I created the [REQUIREMENTS.md](./REQUIREMENTS.md), as I learned from the GitHub Copilot lesson, in a attempt to create a guidesheet for the AI which I believe helped set the tone for what was expected. 
- Also told it to review the md before taking any steps and them impelement according to what's in the file——also adding to it with every approval from me. This helped keep me informed and slow down the process. However, I set the agent to `/autopilot on` which I think bypassed most of the speedbumps——it kepted asking questions then immediately answering itself with: "The user is not availaible." 
- AI writes too much code, it's a task to sift through.

## At least one AI bug you identified and how you fixed it.
- There isn't a bug that I could catch. But the horizontal overflow breaks at 320px which at that size is really small. 

## A code snippet you refactored for clarity.
- Updated the button toggle class name from `tool-button` to `toggle-button` across all files.

## One accessibility improvement you added.
- The [WCAG audit](./Resources/Stark%20Accessibility%20Report%20—%20Flashcards%20App.pdf) came back with a 98% however there was one violation pointed out; one button missing the "Exit study" button didn't have an accessibility name. I updated the HTML, [`button`](./index.html#34)

## What prompt changes improved AI output.
- Including rephrasing and specific points within the suggested prompts helped, for instance, I prompted it to create the [components](./components/) with the js file and expressed these needed to be exported. Also, I specified that it should be careful to not mismatch ids