# SDLC, Agile & the Road to DevOps

> 🎯 **Learning Objectives**:
>
> - Understand the Software Development Life Cycle (SDLC)
> - Learn why Agile replaced Waterfall
> - See how DevOps is the natural next step

---

## Software Development Life Cycle (SDLC)

SDLC is just a fancy way of saying: **"How do we go from an idea to working software?"**

Every software project follows some version of these stages:

```
💡 Idea → 📝 Plan → 🏗️ Build → 🧪 Test → 🚀 Deploy → 🔧 Maintain
```

### The Classic: Waterfall Model

The original approach. Each phase must complete before the next begins — like water flowing down steps.

```
┌─────────────┐
│ Requirements│
└──────┬──────┘
       ▼
┌─────────────┐
│   Design    │
└──────┬──────┘
       ▼
┌─────────────┐
│   Coding    │
└──────┬──────┘
       ▼
┌─────────────┐
│   Testing   │
└──────┬──────┘
       ▼
┌─────────────┐
│ Deployment  │
└──────┬──────┘
       ▼
┌─────────────┐
│ Maintenance │
└─────────────┘
```

### Real-World Waterfall Disaster 💀

> **Example**: A bank spends 18 months building a new mobile app using Waterfall.
>
> - Month 1-3: Gathered all requirements
> - Month 3-6: Designed everything upfront
> - Month 6-14: Built the entire app
> - Month 14-17: Testing... found 200+ bugs 🐛
> - Month 18: Launched — but users hated the UI because trends changed!
>
> **Total waste**: 18 months of work, unhappy customers.

### Why Waterfall Fails

| Problem                   | Impact                             |
| ------------------------- | ---------------------------------- |
| No feedback until the end | Build the wrong thing              |
| Late testing              | Bugs are expensive to fix late     |
| Can't adapt to changes    | Requirements change — that's life! |
| Long delivery cycles      | Competitors ship faster            |

---

## The Agile Revolution 🏃

Agile says: **"Don't try to plan everything upfront. Build small pieces, get feedback, repeat."**

### Agile vs Waterfall

```
Waterfall:
  ████████████████████████████████████████████ → Ship (pray it works)
  |←──────────── 12 months ──────────────────→|

Agile:
  ████ → Ship   ████ → Ship   ████ → Ship   ████ → Ship
  |← 2 weeks →| |← 2 weeks →| |← 2 weeks →| |← 2 weeks →|
  Sprint 1       Sprint 2       Sprint 3       Sprint 4
```

### The Agile Manifesto (2001)

Four core values that changed software forever:

| We Value More                    | Over                        |
| -------------------------------- | --------------------------- |
| **Individuals and interactions** | Processes and tools         |
| **Working software**             | Comprehensive documentation |
| **Customer collaboration**       | Contract negotiation        |
| **Responding to change**         | Following a plan            |

> 💡 The items on the right have value too — we just value the left side **more**.

### Agile Frameworks: Scrum & Kanban

#### Scrum 🏈

The most popular Agile framework. Work is done in fixed-length **sprints** (usually 2 weeks).

```
Sprint (2 weeks)
┌──────────────────────────────────────────────────────────┐
│                                                          │
│  📋 Sprint Planning → 🏗️ Daily Work → 🧪 Test → 📦 Ship  │
│       ↑                                                  │
│  📊 Daily Standup (15 min):                              │
│     "What did I do yesterday?"                           │
│     "What will I do today?"                              │
│     "Any blockers?"                                      │
│                                                          │
│  📝 Sprint Review → What did we deliver?                 │
│  🔍 Sprint Retrospective → How can we improve?           │
└──────────────────────────────────────────────────────────┘
```

**Scrum Roles**:

| Role              | Responsibility                     |
| ----------------- | ---------------------------------- |
| **Product Owner** | Decides WHAT to build (priorities) |
| **Scrum Master**  | Ensures the process works smoothly |
| **Dev Team**      | Decides HOW to build it            |

#### Kanban 📋

Visualize work, limit work-in-progress (WIP), and optimize flow.

```
┌──────────┬──────────┬──────────┬──────────┐
│ Backlog  │  In Prog │  Review  │   Done   │
│          │ (Max: 3) │ (Max: 2) │          │
├──────────┼──────────┼──────────┼──────────┤
│ Task F   │ Task C   │ Task A   │ Task X ✅│
│ Task G   │ Task D   │ Task B   │ Task Y ✅│
│ Task H   │ Task E   │          │ Task Z ✅│
│ Task I   │          │          │          │
└──────────┴──────────┴──────────┴──────────┘
```

> 💡 **Scrum vs Kanban**: Scrum has fixed sprints; Kanban is a continuous flow. Many teams use a hybrid — **Scrumban**.

---

## But Wait... Agile Has a Gap 🤔

Agile made **development** faster, but what about **operations**?

```
   Development Team     |            |    Operations Team
                        |            |
   "Here's the code,    |  xxxxxxxx  |   "This doesn't run on
    it works on my      |  THE WALL  |    our servers!"
    machine!"           |  xxxxxxxx  |
                        |            |   "You didn't tell us about
   Goal: Ship fast      |            |    that dependency!"
                        |            |
                        |            |   Goal: Keep things stable
```

**This is exactly the problem DevOps solves.** → Next topic! 🚀

---

## Quick Recap

```
Waterfall → Too slow, too risky
      ↓
Agile → Fast development, but Dev & Ops still siloed
      ↓
DevOps → Break the wall! Dev + Ops work together
```
