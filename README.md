# Cadence — Interactive Online Course Platform (LMS)

Cadence is a modern, animation-rich Learning Management System built to keep students actively engaged through visual simulations, four-format interactive quizzes, spaced-repetition 3D flashcards, and responsive progress feedback.

Every interaction—from sorting algorithm steps and harmonic wave interference to drag-and-drop quiz reordering and circular XP rings—is designed with crisp spring physics, accessible contrast, and immediate learner feedback. All progress is stored locally in the browser via `localStorage` so there is no account wall or setup required to start learning.

---

## Table of Contents

1. [Key Features](#key-features)
2. [Included Curriculum & Interactive Labs](#included-curriculum--interactive-labs)
3. [Interactive Quiz Engine](#interactive-quiz-engine)
4. [Motion & Animation Architecture](#motion--animation-architecture)
5. [Persistence & Data Model](#persistence--data-model)
6. [Keyboard Shortcuts](#keyboard-shortcuts)
7. [Tech Stack](#tech-stack)
8. [Project Structure](#project-structure)
9. [Getting Started](#getting-started)
10. [Customization Guide](#customization-guide)
11. [Accessibility & Reduced Motion](#accessibility--reduced-motion)

---

## Key Features

- **Course Discovery Catalog**: Filter courses by discipline (`All`, `Design`, `Computer Science`, `Science`, `Strategy`), search by keyword or instructor, sort by rating or duration, and bookmark courses directly into your study queue.
- **Two-Zone Lesson Studio**: Combines an interactive visual stage and bite-sized concept cards on the left with a sticky syllabus checklist and debounced auto-saving Study Notes editor on the right.
- **Six Live Interactive Simulations**: Manipulate real mathematical and visual models directly inside lessons—no static textbook diagrams. Exploring a lab for the first time awards `+25 XP`.
- **Multi-Format Interactive Quizzes**: Practice with multiple choice, drag-and-drop sequence ordering, term-to-definition matching, and click-to-fill token builders.
- **Timed Blitz & Daily Challenge Modes**: Switch between untimed Practice Mode and a 25-second-per-question Timed Blitz with speed bonuses, or run the mixed 5-question Daily Challenge.
- **3D Flip Flashcard Deck**: Flip revision cards with spring-driven 3D rotation, filter by course, use keyboard controls, and mark concepts as mastered for `+10 XP`.
- **Student Engagement & Progress Tracking**: Real-time XP counter, rank progression (Level 1–6), daily study goal selector (`15m`, `30m`, `45m`, `60m`), active day streak, interactive 7-day activity bar chart, and 8 verifiable milestone badges.
- **Light & Dark Study Themes**: Complete Tailwind CSS v4 dual-theme support with `@custom-variant dark` and balanced contrast across every surface.

---

## Included Curriculum & Interactive Labs

Cadence ships with **6 courses**, **24 lessons**, **26 multi-format quiz questions**, and **18 revision flashcards**:

| Course | Discipline | Level | Interactive Simulation Lab |
| --- | --- | --- | --- |
| **Design Systems & Visual Hierarchy** | Design | Foundation | **Modular Scale & WCAG Contrast Explorer** — live typography scale multiplier, base size slider, and real-time luminance contrast checker. |
| **Visual Algorithms & Sorting** | Computer Science | Intermediate | **Sorting Visualizer** — step through Bubble Sort and Insertion Sort with array size, playback speed, play/pause/step/shuffle, and live comparison/swap counters. |
| **Harmonic Motion & Wave Physics** | Science | Foundation | **Dual Wave Superposition** — animate two overlapping sine waves with frequency, phase shift, amplitude, and a 180° destructive cancellation preset. |
| **Foundations of Neural Networks** | Computer Science | Advanced | **Single-Neuron Perceptron** — adjust input signal, weight, bias, and switch between `Sigmoid`, `Tanh`, and `ReLU` activation curves in real time. |
| **Behavioral Economics & Decisions** | Strategy | Foundation | **Prospect Theory Value Curve** — explore loss aversion (`λ`), diminishing sensitivity, and 50/50 coin-flip utility asymmetry. |
| **Quantitative Thinking & Growth Curves** | Strategy | Intermediate | **Compound vs. Linear Growth** — compare deposit growth against exponential compounding with live Rule of 72 doubling-time readouts. |

---

## Interactive Quiz Engine

The Quiz Arena (`src/components/QuizArenaView.tsx`) supports four distinct interactive question mechanics:

1. **Multiple Choice (`multiple-choice`)** — Instant selection feedback, subtle shake on incorrect answers, keyboard shortcuts (`A–D` or `1–4`), and explanation reveal.
2. **Sequence Reordering (`order-sequence`)** — Smooth drag-and-drop list powered by Framer Motion `Reorder.Group`, paired with accessible Up/Down arrow buttons.
3. **Term Matching (`match-pairs`)** — Interactive click-to-pair board that locks matched concepts in emerald, shakes gently on mismatch, and auto-completes once all pairs lock.
4. **Fill-in-the-Blank Token Builder (`fill-blank`)** — Interactive word/formula bank where students place and clear tokens inside inline sentence slots.

### Engagement Mechanics

- **Combo Multiplier**: Answering 2+ questions correctly in a row triggers a streak multiplier (`+(combo - 1) × 15 XP`) and an animated toast notification.
- **Timed Blitz Mode**: Adds a 25-second countdown timer per question with a `+15 XP` speed bonus when answered with more than 12 seconds remaining.
- **Results & Targeted Review**: Displays an animated circular accuracy gauge, confetti celebration on scores `>= 70%`, question-by-question answer breakdown, and a **Retry Missed** action to immediately drill only incorrect items.

---

## Motion & Animation Architecture

Motion is powered by **Framer Motion** and **canvas-confetti**, wrapped in `<MotionConfig reducedMotion="user">` at the app root (`src/App.tsx`):

- **Shared-Element Transitions (`layoutId`)**: Smooth spring underlines on the top navigation bar and sliding active backgrounds inside the category filter bar.
- **Scroll-Linked Progress**: `ScrollProgressBar` combines `useScroll` and `useSpring` to render a hairline reading indicator along the top edge of lesson views.
- **Compositor-Only Transforms**: Cards, tabs, rings, and toast alerts animate GPU-friendly properties (`transform`, `opacity`, `strokeDashoffset`) to keep interactions responsive and smooth.
- **Magnetic Course Cards**: `MagneticCard` subtly responds to pointer coordinates for gentle tactile depth without disrupting legibility.
- **Animated Metrics & Rings**: `CountUpNumber` and `AnimatedRing` interpolate XP, streak counts, and completion percentages using easing curves tuned to settle quickly (`cubic-bezier(0.16, 1, 0.3, 1)`).
- **Celebratory Bursts**: Completing a lesson or passing a quiz triggers tasteful confetti bursts and transient XP toast notifications.

---

## Persistence & Data Model

All student data is persisted locally under the `cadence_lms_state_v1` key in `window.localStorage` via `src/hooks/useLmsStore.ts`. No backend database or sign-in is required.

```ts
interface StudentState {
  enrolledCourseIds: string[];        // Bookmarked / enrolled courses
  completedLessonIds: string[];       // Finished lessons across courses
  masteredFlashcardIds: string[];     // Flashcards marked as mastered
  notesByLessonId: Record<string, string>; // Auto-saved per-lesson study notes
  quizAttempts: QuizAttempt[];        // Up to 25 most recent quiz results
  labsExploredIds: string[];          // Unique interactive labs experimented with
  xp: number;                         // Cumulative experience points (300 XP / level)
  streakDays: number;                 // Active study streak counter
  bestCombo: number;                  // Longest correct-answer quiz streak
  dailyGoalMinutes: number;           // Daily target (15 / 30 / 45 / 60 min)
  todayMinutes: number;               // Estimated minutes completed today
  lastActiveDate: string;             // YYYY-MM-DD key
  weeklyActivity: ActivityDay[];      // Rolling 7-day XP & minutes ledger
  theme: 'light' | 'dark';            // Preferred UI color theme
  activeCourseId: string | null;      // Last opened course
  activeLessonId: string | null;      // Last opened lesson
}
```

Students can clear all local data and start fresh from **Achievements & Activity → Local progress storage → Reset progress** (with an inline confirmation prompt).

---

## Keyboard Shortcuts

| Context | Key | Action |
| --- | --- | --- |
| Multiple-Choice Quiz | `A` / `B` / `C` / `D` or `1`–`4` | Select an answer option |
| Quiz Feedback Screen | `Enter` | Advance to the next question or results |
| 3D Flashcards | `Space` | Flip card between question and answer |
| 3D Flashcards | `←` / `→` | Navigate to previous / next flashcard |

---

## Tech Stack

- **Framework**: React 19 + TypeScript + Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`) with `@custom-variant dark`
- **Animation**: Framer Motion + `canvas-confetti`
- **Icons**: Lucide React
- **Typography**: `Bricolage Grotesque` (display), `Plus Jakarta Sans` (body), `IBM Plex Mono` (formulas, timers, tabular numbers)
- **Persistence**: Browser `localStorage`

---

## Project Structure

```text
/
├── index.html                          # Entry HTML, metadata & Google Fonts
├── metadata.json                       # Application metadata
├── package.json                        # Dependencies and scripts
├── README.md                           # Project documentation
├── vite.config.ts                      # Vite + Tailwind v4 configuration
└── src/
    ├── main.tsx                        # React root mount
    ├── index.css                       # Global Tailwind v4 theme, sliders & 3D helpers
    ├── App.tsx                         # App shell, MotionConfig, view routing & XP toasts
    ├── assets/images/                  # Cohesive generated editorial course photography
    ├── types/
    │   └── lms.ts                      # TypeScript domain interfaces
    ├── data/
    │   ├── courses.ts                  # 6 courses, 24 lessons, quizzes & flashcards
    │   └── achievements.ts             # 8 milestone badges & level calculation
    ├── hooks/
    │   └── useLmsStore.ts              # localStorage persistence & actions hook
    └── components/
        ├── TopNav.tsx                  # 3-zone top navigation bar & mobile drawer
        ├── MotionPrimitives.tsx        # AnimatedRing, CountUpNumber, MagneticCard, toasts
        ├── DiscoverView.tsx            # Hero split, KPI strip, filters & course catalog
        ├── MyLearningView.tsx          # Enrolled courses, daily goal, history & notes
        ├── CourseLessonView.tsx        # Lesson studio, syllabus & auto-saving notes
        ├── QuizArenaView.tsx           # Quiz hub, 4-format runner, results & flashcards
        ├── AchievementsView.tsx        # Level card, 7-day chart, badges & reset control
        └── simulations/
            └── InteractiveLab.tsx      # 6 embedded interactive learning labs
```

---

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Install & Run Locally

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Build for production
npm run build

# Type-check / lint
npm run lint
```

Open the local URL printed by Vite in your browser to explore Cadence.

---

## Customization Guide

### Adding a New Course

Append a new `Course` object inside `src/data/courses.ts` with unique `id`, `lessons`, `quiz`, and `flashcards` arrays. Courses automatically appear in **Discover**, category filters, **My Learning**, **Quizzes**, and the **3D Flashcard Deck**.

### Adding a New Quiz Question

Use any of the four supported discriminated union shapes from `src/types/lms.ts`:
- `type: 'multiple-choice'` with `options` and `correctIndex`
- `type: 'order-sequence'` with `items` and `correctOrder`
- `type: 'match-pairs'` with `pairs` (`{ id, term, definition }`)
- `type: 'fill-blank'` with `sentenceParts`, `tokens`, and `correctTokens`

### Adding a New Interactive Lab

1. Add a new key to the `SimulationKind` union in `src/types/lms.ts`.
2. Implement the interactive component inside `src/components/simulations/InteractiveLab.tsx` and wire its `case` in the switch statement, calling `onInteract()` when the learner manipulates a control so XP and badges update automatically.
3. Reference the new `simulation` key on any lesson inside `src/data/courses.ts`.

### Adding a New Achievement Badge

Add an entry to the `ACHIEVEMENTS` array in `src/data/achievements.ts` with a `getProgress(state, totalCourses)` function returning `{ current, target, unlocked }`.

---

## Accessibility & Reduced Motion

- Respects system reduced-motion preferences via `<MotionConfig reducedMotion="user">` and CSS `@media (prefers-reduced-motion: reduce)`.
- All interactive controls include clear focus rings (`focus-visible:ring-*`), semantic button labels, and explicit icon + text feedback (never relying on color hue alone).
- Numeric tables, timers, counters, and progress readouts use `tabular-nums` for stable vertical alignment.
- Course images include `referrerPolicy="no-referrer"` and resilient CSS/SVG fallbacks.

---

## License

Apache-2.0
