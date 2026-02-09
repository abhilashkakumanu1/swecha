# Git Branching & Collaboration

> 🎯 **Learning Objectives**:
>
> - Understand branches and why they matter
> - Learn merging, rebasing, and conflict resolution
> - Master collaboration workflows

---

## What is a Branch?

A branch is a **lightweight, movable pointer** to a commit. Think of it as a parallel universe for your code.

```
                          main
                            ↓
  C1 ──── C2 ──── C3 ──── C4
                    \
                     C5 ──── C6
                              ↑
                          feature-login
```

> 💡 **Real-world analogy**: Editing a Google Doc vs making a copy. With branches, everyone works on their own copy and merges it back when ready.

---

## Branch Operations

### Creating & Switching Branches

```bash
# Create a new branch
git branch feature-login

# Switch to it
git checkout feature-login

# Or do both in one command ✨
git checkout -b feature-login

# Even newer syntax (Git 2.23+)
git switch -c feature-login
```

### Listing Branches

```bash
# Local branches
git branch

# All branches (including remote)
git branch -a

# See which branch you're on
git branch --show-current
```

### Deleting Branches

```bash
# Delete a merged branch
git branch -d feature-login

# Force delete (even if not merged)
git branch -D feature-login
```

---

## Merging

Merging combines the work from one branch into another.

### Fast-Forward Merge (Simple Case)

When the target branch hasn't changed since you branched off:

```
Before:
  main:     C1 ── C2
                    \
  feature:           C3 ── C4

After merge:
  main:     C1 ── C2 ── C3 ── C4
                                ↑
                            main (fast-forwarded)
```

```bash
git checkout main
git merge feature-login
# Fast-forward — no new commit needed!
```

### Three-Way Merge (Both Branches Changed)

```
Before:
  main:     C1 ── C2 ── C5
                    \
  feature:           C3 ── C4

After merge:
  main:     C1 ── C2 ── C5 ── M (merge commit)
                    \        /
  feature:           C3 ── C4
```

```bash
git checkout main
git merge feature-login
# Creates a merge commit M
```

---

## Merge Conflicts 😱

Conflicts happen when **two branches modify the same line** in the same file.

```bash
$ git merge feature-login
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Automatic merge failed; fix conflicts and then commit.
```

### What a Conflict Looks Like

```html
<h1>Welcome to our site</h1>
<<<<<<< HEAD
<p>This is the main branch version</p>
=======
<p>This is the feature branch version</p>
>>>>>>> feature-login
```

### How to Resolve It

1. Open the file and choose what to keep
2. Remove the conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`)
3. Stage and commit

```bash
# After manually editing the file:
git add index.html
git commit -m "Resolve merge conflict in index.html"
```

> 💡 **Pro tip**: VS Code has a built-in merge conflict editor — it highlights conflicts and lets you click "Accept Current", "Accept Incoming", or "Accept Both".

---

## Git Staging (The Index)

The staging area lets you craft commits carefully.

```bash
# You changed 5 files, but only want to commit 2:
git add file1.txt file2.txt
git commit -m "Fix login bug"

# The other 3 files stay in working directory for the next commit
```

### Handy Staging Commands

```bash
# Stage specific parts of a file (interactive)
git add -p filename.txt
# Git will show you each chunk — y(es), n(o), s(plit)

# Unstage a file
git restore --staged filename.txt

# Discard changes in working directory
git restore filename.txt
```

---

## Collaboration Workflows

### Feature Branch Workflow (Most Common)

```
main:          C1 ── C2 ──────────── M1 ──────────── M2
                     \              /                 /
feature-A:            C3 ── C4 ── C5                 /
                                     \              /
feature-B:                            C6 ── C7 ── C8
```

**Steps:**

1. Create a branch from `main`
2. Work on your feature
3. Open a **Pull Request** (PR)
4. Team reviews your code
5. Merge into `main`
6. Delete the feature branch

### Pull Request (PR) Workflow

```
  1. git checkout -b feature-dark-mode
  2. # make changes, commit, push
  3. git push origin feature-dark-mode
  4. Open Pull Request on GitHub
          |
  5. Team reviews code
     "Looks good! Maybe add a test?"
          |
  6. Add more commits if needed
          |
  7. Approved --> Merge!
          |
  8. Delete the feature branch
```

> 💡 **PRs aren't just for merging** — they're where code review, discussion, and knowledge sharing happen.

---

## Common Git Scenarios & Fixes

### "I committed to the wrong branch!"

```bash
# Undo the last commit (keep changes)
git reset --soft HEAD~1

# Switch to the right branch
git checkout correct-branch

# Commit there
git commit -m "My changes"
```

### "I need to save my work but switch branches!"

```bash
# Stash your changes
git stash

# Switch branches, do work, come back
git checkout main
# ... do stuff ...
git checkout feature-branch

# Get your changes back
git stash pop
```

### "I want to undo a pushed commit!"

```bash
# Create a new commit that undoes the changes (safe!)
git revert abc1234
git push origin main
```

---

## Git Best Practices

| Practice                         | Why                                        |
| -------------------------------- | ------------------------------------------ |
| Commit often, push often         | Smaller changes = easier to review & debug |
| Write meaningful commit messages | Future you will thank you                  |
| Use branches for everything      | Keep `main` clean and deployable           |
| Pull before push                 | Avoid unnecessary conflicts                |
| Never force push to `main`       | You'll lose team's work                    |
| Review PRs promptly              | Don't block your teammates                 |

### Good vs Bad Commit Messages

```bash
# ❌ Bad
git commit -m "fix"
git commit -m "update"
git commit -m "stuff"
git commit -m "asdfgh"

# ✅ Good
git commit -m "Fix login redirect for expired sessions"
git commit -m "Add dark mode toggle to settings page"
git commit -m "Refactor payment service to use Stripe API v3"
```

---

## Quick Recap

```
Branches → Work in isolation, merge when ready
Merging → Combine branches (conflicts happen, that's OK!)
Staging → Control exactly what goes into each commit
PRs → Code review + collaboration = better code
```
