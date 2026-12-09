# Accessibility notes for the board

## Structure

- [ ] One h1; cards use h3 under the hidden h2 so headings stay in order.
- [ ] Use <main>, <header>, <footer>, <form role="search">, <ul> for the cards.
- [ ] Buttons for actions, links for navigation. Never a clickable <div>.

## Forms

- [ ] Every input has a <label for>. The radio group has <fieldset> and <legend>.
- [ ] Placeholder text is an example, not the label.

## Live updates

- [ ] The result count is in aria-live="polite" so screen readers hear it.
- [ ] Do not move focus while the user is typing in the search box.

## Dialog

- [ ] Use <dialog> with showModal(); it traps focus and closes with Esc.
- [ ] Give it a heading; send focus back to the opener on close.

## Safe rendering

- [ ] Fill cards with textContent, not innerHTML, so data can never run as code.

## Motion and zoom

- [ ] Respect prefers-reduced-motion.
- [ ] At 200% zoom and at 360 px nothing scrolls sideways.
