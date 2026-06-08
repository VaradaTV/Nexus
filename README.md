# Zylabix Nexus (Nexus OS)

Welcome to **Zylabix Nexus (Nexus OS)** — a beautiful, premium, and feature-rich personal dashboard designed to act as your command center. Nexus OS bridges high-level goal-setting, daily execution checklist tracking, financial ledgers, and biometric logs into a single, cohesive, local-storage-persisted workspace, accompanied by an integrated AI life consultant.

---

## 🎨 Dual-Theme Visuals

Nexus OS features a custom-crafted interface designed with a focus on premium aesthetics, micro-interactions, and visual harmony:

*   **Dark Theme (Obsidian mode)**: Built using obsidian shades (`#03050c`), custom radial cyberpunk gradients, and neon accent glows (purple, cyan, emerald, rose, amber).
*   **Light Theme (Slate mode)**: Built using high-contrast slate colors (`#f1f5f9` / `#0f172a`), clean card drop-shadows, and gorgeous opaque solid pastel palettes for cards.

---

## ✨ Features

### 1. 🎯 Macro-Goals & Micro-Tasks
*   **Macro-Goals**: Define multi-category achievements (Career & Projects, Health & Fitness, Finance, Relationships, Personal Growth) with target dates and interactive progress tracking.
*   **Checklist Execution**: A kanban-style checklist that tracks daily tasks sorted by priority (High, Medium, Low) and features nested subtasks.
*   **Linked Planning**: Link individual checklist tasks to macro-goals to dynamically compute and update goal completion progress.

### 2. 📝 Google Keep-Style Notes View
*   **Responsive Layouts**: Toggle between Grid and List view.
*   **Fuzzy Search**: Filter notes instantly by matching title keywords, text contents, or tag parameters.
*   **Vibrant Color Coding**: Apply custom color themes (Indigo, Teal, Amber, Rose, Emerald, Slate). Card backgrounds are fully filled with linear color-gradients, featuring deep/dark accent corners.
*   **NLP Tagging**: Organize items with inline hashtag parsing (`#work`, `#general`) and link them directly to tasks or goals.

### 3. 💵 Ledger & Financial Analytics
*   **Ledger Log**: Log financial transactions categorized under Income, Expense, or Investment.
*   **Multi-Currency Support**: Supports global currencies (USD, EUR, GBP, JPY, INR, CAD) converting exchange rates automatically.
*   **Monthly Savings Rate**: Displays dynamic, color-coded summaries for savings rate percentages, investments, and net worth progress.

### 4. 🧘 Health, Habits & Wellness Tracker
*   **Weekly Grid**: Check off daily wellness habits (Hydration, Exercise, Sleep, Healthy Eating, Mindfulness).
*   **Daily Biometrics**: Log weight, mood (emoji-based), and daily calorie intakes.
*   **Health Score**: Computes a dynamic daily wellness score (Habit achievements + Mood scales) on a 100-point metric scale.

### 5. 🤖 Nexus AI Sidebar Assistant
*   **NLP Quick-Capture**: Type natural sentences (e.g., *"$4.50 coffee"*, *"mood 5"*, *"Run 5k tomorrow !high"*) and let the parser route transactions, tasks, or biometrics to the correct logs automatically.
*   **Contextual Analysis**: Chat with the integrated assistant to analyze weekly budget logs, habits progress, and overall performance.

---

## 🛠️ Technology Stack

*   **Frontend Library**: React 19 (Hooks, Context Provider for state management)
*   **Build System**: Vite
*   **Styling**: Custom Vanilla CSS (custom design variables, glassmorphism, keyframe animations, smooth scale HMR updates)
*   **State Persistence**: Auto-synced with `localStorage` (sessions, tasks, habits, ledgers remain intact on reload)

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### Installation
1. Clone the repository:
   ```bash
   git clone <your-repository-url>
   cd "ZYLABIX NEXUS"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Build the production package:
   ```bash
   npm run build
   ```

---

## 📄 License
This project is proprietary and built for personal organization. All rights reserved.
