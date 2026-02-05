# Terminal Setup & Configuration

> 🎯 **Goal**: Get comfortable with the command line — your new best friend in DevOps

---

## Why CLI Matters in DevOps

In DevOps, you'll spend **80%+ of your time** in the terminal. Why?

- Servers don't have GUIs
- Automation scripts run in terminals
- CI/CD pipelines are all CLI-based
- It's faster once you get used to it!

> 💡 **Think of it this way**: GUI is like driving with GPS voice navigation. CLI is like knowing the roads by heart — faster and more flexible.

---

## Terminal Options by OS

### macOS 🍎

| Terminal         | Description                       |
| ---------------- | --------------------------------- |
| **Terminal.app** | Built-in, gets the job done       |
| **iTerm2** ⭐    | Feature-rich, highly recommended  |
| **Warp**         | Modern, AI-powered (newer option) |

**Instructor uses**: iTerm2 + Oh My Zsh

### Windows 🪟

| Terminal             | Description                   |
| -------------------- | ----------------------------- |
| **Windows Terminal** | Modern, supports tabs         |
| **PowerShell**       | Windows-native scripting      |
| **Git Bash**         | Unix-like commands on Windows |
| **WSL2** ⭐          | Full Linux inside Windows!    |

> 💡 **Recommended for Windows users**: Install WSL2 (Windows Subsystem for Linux) for the best DevOps experience

### Linux 🐧

Most distros come with great terminals! GNOME Terminal, Konsole, or Alacritty are all solid choices.

---

## 🔧 Demo: My Terminal Setup (macOS)

### iTerm2 Installation

```bash
# Using Homebrew (macOS package manager)
brew install --cask iterm2
```

Or download from: https://iterm2.com/

### Oh My Zsh - Make Your Terminal Awesome

Oh My Zsh adds:

- Beautiful themes
- Smart auto-completion
- Useful aliases
- Plugin ecosystem

#### Installation

```bash
# Install Oh My Zsh
sh -c "$(curl -fsSL https://raw.github.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
```

#### Popular Themes

Edit `~/.zshrc` and change the theme:

```bash
# Open config file
nano ~/.zshrc

# Find and change this line:
ZSH_THEME="robbyrussell"  # default

# Popular alternatives:
ZSH_THEME="agnoster"      # powerline-style
ZSH_THEME="powerlevel10k/powerlevel10k"  # highly customizable
```

#### Useful Plugins

```bash
# In ~/.zshrc, find the plugins line:
plugins=(
    git                 # Git aliases and shortcuts
    docker              # Docker completions
    kubectl             # Kubernetes completions
    zsh-autosuggestions # Fish-like suggestions
    zsh-syntax-highlighting # Colorful commands
)
```

After editing, reload:

```bash
source ~/.zshrc
```

---

## Understanding Command Structure

Every command follows this pattern:

```
command [options] [arguments]
```

### Examples Breakdown

```bash
ls -la /home
│   │   │
│   │   └── argument: what to list (directory path)
│   └────── options: -l (long format) -a (all files)
└────────── command: list directory contents

docker run -d -p 8080:80 nginx
│       │   │  │         │
│       │   │  │         └── argument: image name
│       │   │  └──────────── option: port mapping
│       │   └─────────────── option: detached mode
│       └─────────────────── subcommand: run a container
└─────────────────────────── command: docker CLI
```

### Option Formats

```bash
# Short form (single dash, single letter)
ls -l
ls -a
ls -la  # Combined short options

# Long form (double dash, full word)
ls --all
ls --size

# With values
docker run --name mycontainer nginx
docker run -p 8080:80 nginx
```

---

## Getting Help (Super Important!)

### 1. `--help` Flag

Almost every command supports this:

```bash
docker --help
git --help
ls --help
kubectl --help
```

### 2. `man` Pages (Manual)

Comprehensive documentation:

```bash
man ls      # Manual for ls
man docker  # Manual for docker

# Navigation in man pages:
# Space     - next page
# b         - previous page
# /pattern  - search
# q         - quit
```

### 3. `tldr` - Simplified Man Pages ⭐

**Game changer!** Community-maintained simplified examples.

```bash
# Install tldr
npm install -g tldr
# or
brew install tldr

# Usage
tldr docker
tldr git commit
tldr tar
```

**Example output for `tldr tar`:**

```
tar

Archiving utility.

- Create an archive from files:
  tar -cf target.tar file1 file2 file3

- Extract an archive:
  tar -xf source.tar

- Create a gzipped archive:
  tar -czf target.tar.gz file1 file2

... and more practical examples!
```

> 💡 **Pro tip**: When stuck, try in this order:
>
> 1. `command --help` (quick overview)
> 2. `tldr command` (practical examples)
> 3. `man command` (full documentation)

---

## 🏋️ Exercise: Set Up Your Terminal

### For macOS:

1. Download and install iTerm2
2. Install Oh My Zsh
3. Try changing your theme
4. Install `tldr`: `brew install tldr`

### For Windows:

1. Enable WSL2: [Microsoft Guide](https://docs.microsoft.com/en-us/windows/wsl/install)
2. Install Ubuntu from Microsoft Store
3. Install Oh My Zsh in WSL
4. Install Windows Terminal for a better experience

### For Linux:

1. Oh My Zsh works great on Linux too!
2. Install: `sudo apt install zsh` then Oh My Zsh script

### For Everyone (Killercoda Option):

1. Go to [killercoda.com](https://killercoda.com/)
2. Start any Ubuntu or Docker playground
3. You have a ready terminal!

---

## Shell vs Terminal: What's the Difference?

```
┌─────────────────────────────────────────┐
│           Terminal (iTerm2)             │  ← The window/application
│  ┌───────────────────────────────────┐  │
│  │         Shell (zsh/bash)          │  │  ← The interpreter
│  │                                   │  │
│  │  $ echo "Hello DevOps!"          │  │
│  │  Hello DevOps!                   │  │
│  │  $                               │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

- **Terminal**: The application/window (iTerm2, Terminal.app, Windows Terminal)
- **Shell**: The command interpreter running inside (bash, zsh, fish, PowerShell)

Common shells:

- `bash` - Bourne Again Shell (most common default)
- `zsh` - Z Shell (macOS default since Catalina, more features)
- `fish` - Friendly Interactive Shell (user-friendly but different syntax)
- `sh` - Original Bourne Shell (basic, scripting)

Check your current shell:

```bash
echo $SHELL
```

---

## Next Steps

Now that your terminal is set up, let's learn the essential commands!

👉 [Next: Essential Commands](./02-essential-commands.md)

---

## 📚 Resources

- [Oh My Zsh GitHub](https://github.com/ohmyzsh/ohmyzsh)
- [iTerm2 Documentation](https://iterm2.com/documentation.html)
- [TLDR Pages](https://tldr.sh/)
- [WSL2 Installation Guide](https://docs.microsoft.com/en-us/windows/wsl/install)
- [Powerlevel10k Theme](https://github.com/romkatv/powerlevel10k)
