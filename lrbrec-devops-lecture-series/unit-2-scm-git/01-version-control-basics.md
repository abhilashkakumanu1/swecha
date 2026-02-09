# Version Control & Git Fundamentals

> 🎯 **Learning Objectives**:
>
> - Understand why version control exists
> - Learn the history and evolution of source code management
> - Master Git basics: install, configure, and core workflow

---

## Why Version Control?

Ever done this? 👀

```
📁 my-project/
├── report.docx
├── report_final.docx
├── report_final_v2.docx
├── report_final_v2_ACTUALLY_FINAL.docx
├── report_final_v2_ACTUALLY_FINAL_revised.docx
└── report_final_v2_ACTUALLY_FINAL_revised_SUBMITTED.docx  😭
```

Now imagine this with **source code** and **10 developers** working on it simultaneously. Chaos!

### What Version Control Gives You

| Without VCS                  | With VCS                         |
| ---------------------------- | -------------------------------- |
| "Who changed this?"          | Full history of every change     |
| "Which version was working?" | Roll back to any point in time   |
| "Don't touch my file!"       | Multiple people edit in parallel |
| Email zip files around       | Clone, push, pull — done         |
| Lost code after crash        | Code safely stored remotely      |

---

## A Brief History of Version Control

```
1972: SCCS           → First VCS, single user, local only
        ↓
1986: CVS            → Multiple users, but centralized server
        ↓
2000: SVN (Subversion) → Better CVS, still centralized
        ↓
2005: Git 🎉         → Distributed, fast, created by Linus Torvalds
        ↓
2008: GitHub          → Git + social coding + collaboration
```

> 💡 **Fun fact**: Linus Torvalds (creator of Linux) built Git in just **2 weeks** because he was frustrated with existing tools!

### Centralized vs Distributed

```
Centralized (SVN):                 Distributed (Git):

    +----------+                    +----------+
    |  Central |                    |  Remote  |
    |  Server  |                    | (GitHub) |
    +----+-----+                    +----+-----+
         |                               |
    +----+----+                  +-------+-------+
    |    |    |                  |       |       |
    v    v    v                  v       v       v
  +---+ +---+ +---+          +-----+ +-----+ +-----+
  |Dev| |Dev| |Dev|          |Full | |Full | |Full |
  | A | | B | | C |          |Repo | |Repo | |Repo |
  +---+ +---+ +---+          | A   | | B   | | C   |
                              +-----+ +-----+ +-----+

  Server down = nobody          Each dev has a COMPLETE copy!
  can work!                     Server down = keep working!
```

---

## Git Installation

### Check if Git is Installed

```bash
git --version
# git version 2.42.0
```

### Install Git

| OS      | Command                                           |
| ------- | ------------------------------------------------- |
| macOS   | `brew install git` or Xcode Command Line Tools    |
| Ubuntu  | `sudo apt install git`                            |
| Windows | Download from [git-scm.com](https://git-scm.com/) |

### First-Time Setup

```bash
# Tell Git who you are (use your real info!)
git config --global user.name "Niharika"
git config --global user.email "niharika@example.com"

# Set default branch name
git config --global init.defaultBranch main

# Check your config
git config --list
```

---

## Git Features

| Feature                | What It Means                                |
| ---------------------- | -------------------------------------------- |
| **Distributed**        | Full repo on every machine                   |
| **Fast**               | Almost all operations are local              |
| **Branching**          | Cheap branches — create hundreds if you want |
| **Staging Area**       | Choose exactly what to commit                |
| **Data Integrity**     | Every file is checksummed (SHA-1)            |
| **Free & Open Source** | No licensing costs                           |

---

## Git Workflow: The Three Areas

This is the most important concept in Git:

```
+----------------+     git add     +----------------+   git commit   +----------------+
|                | ------------->  |                | ------------->  |                |
|   Working      |                |    Staging     |                |     Local      |
|   Directory    |                |    Area        |                |   Repository   |
|                |  <-----------  |   (Index)      |                |                |
|  (your files)  |  git restore   |                |                |   (.git/)      |
+----------------+                +----------------+                +-------+--------+
                                                                            |
                                                                        git push
                                                                            |
                                                                            v
                                                                    +----------------+
                                                                    |    Remote      |
                                                                    |   Repository   |
                                                                    |   (GitHub)     |
                                                                    +----------------+
```

### The Basic Git Dance 💃

```bash
# 1. Make changes to files
echo "Hello DevOps" > hello.txt

# 2. Stage the changes (add to staging area)
git add hello.txt

# 3. Commit (save to local repo with a message)
git commit -m "Add greeting file"

# 4. Push to remote (share with the team)
git push origin main
```

> 💡 Think of it like sending a parcel:
>
> 1. **Working Directory** = Your desk (where you work)
> 2. **Staging Area** = The packing box (what you're about to send)
> 3. **Commit** = Sealed & labeled parcel
> 4. **Push** = Drop at the post office (remote)

---

## Essential Git Commands

### Starting a Project

```bash
# Create a new repo
git init my-project
cd my-project

# OR clone an existing repo
git clone https://github.com/user/repo.git
```

### Daily Workflow

```bash
# Check status (your best friend 🤝)
git status

# See what changed
git diff

# Stage changes
git add filename.txt          # specific file
git add .                     # all changes

# Commit
git commit -m "Describe what you did"

# Pull latest from team
git pull origin main

# Push your changes
git push origin main
```

### Viewing History

```bash
# See commit history
git log
git log --oneline             # compact view
git log --oneline --graph     # with branch visualization

# See who changed what
git blame filename.txt

# See a specific commit
git show abc1234
```

---

## Working with Remote Repositories

```
Your Machine                          GitHub
+------------------+                  +------------------+
|                  |   git push -->   |                  |
|  Local Repo      | ---------------> |  Remote Repo     |
|                  |                  |  (origin)        |
|                  |  <-- git pull    |                  |
|                  | <--------------- |                  |
+------------------+                  +------------------+
```

```bash
# Add a remote
git remote add origin https://github.com/user/repo.git

# See remotes
git remote -v

# Push to remote
git push origin main

# Pull from remote
git pull origin main

# Fetch (download changes without merging)
git fetch origin
```

---

## Quick Recap

```
VCS saves your code history → Git is the best VCS
                    ↓
Git is distributed → everyone has the full repo
                    ↓
Workflow: Edit → Stage (add) → Commit → Push
                    ↓
Next up: Branching & Collaboration! 🌿
```
