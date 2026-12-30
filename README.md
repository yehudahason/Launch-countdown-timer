# Launch Countdown Timer

A responsive, accessible countdown timer built with React and TypeScript. This project is a solution to the [Launch countdown timer challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/launch-countdown-timer-N0XkGfyz-).

## Overview

The application displays a live countdown with animated flip cards for days, hours, minutes, and seconds. Users can configure a new countdown through the settings dialog and see a launch celebration when the timer reaches zero.

### Screenshot

![Launch Countdown Timer application](./screenshot.png)

### Links

- [Live site](https://yehudahason.github.io/Launch-countdown-timer/)
- [Frontend Mentor challenge](https://www.frontendmentor.io/challenges/launch-countdown-timer-N0XkGfyz-)

## Features

- Responsive layout for mobile, tablet, and desktop.
- Real-time countdown with a default duration of nine days.
- Two-stage 3D flip-card animations.
- Configurable countdown duration with input validation.
- Launch message and celebration animation when the countdown ends.
- Keyboard-accessible settings dialog.
- Support for reduced motion through both system preferences and an in-app setting.

## Built with

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- CSS keyframes and 3D transforms
- Node.js test runner
- Playwright and axe-core
- ESLint
- GitHub Pages

## What I learned

- **Time-based state management:** Calculating the remaining time from an absolute deadline rather than decrementing a counter, avoiding accumulated timer drift when browser intervals are delayed.
- **React hooks and custom hooks:** Separating reusable countdown logic from presentation, managing effects, and cleaning up intervals, timeouts, and event listeners.
- **CSS animation:** Creating split-flap animations with CSS perspective, transforms, transform origins, keyframes, and coordinated animation phases.
- **Responsive design:** Using Tailwind's responsive utilities, flexible layouts, and fluid typography to adapt the timer to different screen sizes.
- **Type-safe and reusable code:** Defining duration types, extracting pure utility functions, and rendering repeated timer units and form fields from a shared configuration.
- **Accessible interfaces:** Using native HTML dialogs, semantic roles, focus restoration, visible focus indicators, and live status announcements without announcing every countdown tick.
- **User preferences:** Using `matchMedia` and React's `useSyncExternalStore` to respect reduced-motion preferences and providing a manual animation toggle.
- **Automated testing:** Testing time calculations, edge cases, keyboard interactions, responsive layout, and accessibility regressions against a production build.

## Accessibility

The settings dialog supports keyboard navigation with Tab and Shift+Tab, closes with Escape, and restores focus to the settings button. The countdown exposes a single readable value to assistive technologies while its decorative flip cards are hidden from the accessibility tree. Completion is announced through a status region.

Animations can be disabled without affecting countdown accuracy. The application also includes labelled form controls, visible keyboard focus, and improved color contrast.

## Project structure

```text
src/
├── components/      # Timer, flip cards, settings, launch screen and footer
├── hooks/           # Countdown and reduced-motion state
├── utils/           # Duration calculations and validation
├── App.tsx          # Application composition
├── index.css        # Global styles and flip animations
└── main.tsx         # React entry point
tests/
├── countdown.test.mjs
└── browser/
    └── countdown.browser.mjs
```

## Getting started

Use Node.js 24 or later.

```bash
npm ci
npm run dev
```

### Testing

```bash
npm test
npm run lint
npm run build
```

Install the Playwright Chromium browser and run the browser tests:

```bash
npx playwright install chromium
npm run test:browser
```

The test suite includes 5 unit tests and 9 browser tests, covering countdown calculations, validation, completion and restart, focus management, reduced motion, responsive layout, and automated WCAG A/AA checks using axe-core.

## Author

- GitHub — [Yehuda Hason](https://github.com/yehudahason)
- Frontend Mentor — [Yehuda Hason](https://www.frontendmentor.io/profile/yehudahason)
