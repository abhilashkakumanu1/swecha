# Essential CLI Commands

> 🎯 **Goal**: Master the commands you'll use daily in DevOps

---

## Navigation & File System

### Where Am I?

```bash
pwd
# Print Working Directory - shows your current location
# Example output: /Users/abhilash/projects/myapp
```

### Moving Around

```bash
cd /path/to/directory    # Change to specific directory
cd ~                     # Go to home directory
cd ..                    # Go up one level
cd -                     # Go to previous directory (super useful!)
cd ../..                 # Go up two levels
```

> 💡 **Pro tip**: Use `Tab` for auto-completion! Type `cd Doc` then press Tab.

### Listing Files

```bash
ls              # List files
ls -l           # Long format (permissions, size, date)
ls -la          # Include hidden files (starting with .)
ls -lh          # Human-readable file sizes
ls -lt          # Sort by modification time
ls -ltr         # Sort by time, reversed (oldest first)
```

**Understanding `ls -l` output:**

```
-rw-r--r--  1 abhilash staff  4096 Feb  5 10:30 README.md
│├─┤├─┤├─┤     │        │      │         │        │
│ │  │  │      │        │      │         │        └── filename
│ │  │  │      │        │      │         └── modification date
│ │  │  │      │        │      └── file size
│ │  │  │      │        └── group
│ │  │  │      └── owner
│ │  │  └── others permissions
│ │  └── group permissions
│ └── owner permissions
└── file type (- = file, d = directory)
```

---

## File Operations

### Creating

```bash
touch filename.txt           # Create empty file
touch file1.txt file2.txt    # Create multiple files
mkdir dirname                # Create directory
mkdir -p path/to/deep/dir    # Create nested directories
```

### Reading

```bash
cat file.txt                 # Display entire file
less file.txt                # Paginated view (q to quit)
head file.txt                # First 10 lines
head -n 20 file.txt          # First 20 lines
tail file.txt                # Last 10 lines
tail -n 20 file.txt          # Last 20 lines
tail -f logfile.log          # Follow file (great for logs!)
```

### Copying, Moving, Deleting

```bash
cp source.txt dest.txt       # Copy file
cp -r sourcedir/ destdir/    # Copy directory recursively

mv oldname.txt newname.txt   # Rename file
mv file.txt /path/to/dest/   # Move file

rm file.txt                  # Delete file
rm -r directory/             # Delete directory recursively
rm -rf directory/            # Force delete (careful!)
```

> ⚠️ **Warning**: `rm -rf` is dangerous! There's no recycle bin in terminal. Double-check before running!

---

## Viewing & Searching

### Finding Files

```bash
find . -name "*.txt"                    # Find files by name
find . -type f -name "*.log"            # Find only files
find . -type d -name "config"           # Find only directories
find . -mtime -7                        # Modified in last 7 days
find . -size +100M                      # Files larger than 100MB
```

### Searching File Contents

```bash
grep "pattern" file.txt                 # Search in file
grep -r "pattern" .                     # Search recursively in directory
grep -i "pattern" file.txt              # Case-insensitive
grep -n "pattern" file.txt              # Show line numbers
grep -v "pattern" file.txt              # Invert match (exclude pattern)
grep -l "pattern" *.txt                 # List only filenames that match
```

> 💡 **Pro tip**: `grep` is your best friend for debugging!

```bash
# Real-world examples:
grep -r "ERROR" /var/log/               # Find errors in logs
grep -r "TODO" --include="*.py" .       # Find TODOs in Python files
docker logs container | grep "error"   # Filter container logs
```

---

## Text Processing

### Essential Pipeline Operators

```bash
|     # Pipe: send output of one command to another
>     # Redirect: write output to file (overwrite)
>>    # Append: write output to file (append)
<     # Input: read input from file
```

### Examples

```bash
# Count lines in a file
cat file.txt | wc -l

# Find and count
grep "ERROR" app.log | wc -l

# Sort and get unique values
cat data.txt | sort | uniq

# Save output to file
ls -la > files.txt
echo "new line" >> files.txt    # Append

# Chain multiple commands
cat access.log | grep "404" | awk '{print $7}' | sort | uniq -c | sort -rn | head
# ↑ This finds the most common 404 URLs in an access log!
```

### Useful Text Commands

```bash
wc filename.txt          # Word, line, character count
wc -l filename.txt       # Just line count
sort filename.txt        # Sort lines
uniq filename.txt        # Remove adjacent duplicates
cut -d',' -f1 data.csv   # Extract first column of CSV
awk '{print $1}' file    # Print first column
sed 's/old/new/g' file   # Replace text
```

---

## Process Management

### Viewing Processes

```bash
ps                       # Your processes
ps aux                   # All processes
ps aux | grep nginx      # Find specific process

top                      # Interactive process viewer
htop                     # Better interactive viewer (if installed)
```

### Managing Processes

```bash
command &                # Run in background
Ctrl+C                   # Kill foreground process
Ctrl+Z                   # Suspend foreground process
bg                       # Resume suspended process in background
fg                       # Bring background process to foreground

kill PID                 # Terminate process by ID
kill -9 PID              # Force kill
killall processname      # Kill by name
```

---

## Network Basics

```bash
ping google.com                    # Test connectivity
curl https://api.example.com       # HTTP request
curl -I https://example.com        # Just headers
wget https://example.com/file.zip  # Download file

netstat -tulpn                     # Active connections
lsof -i :8080                      # What's using port 8080
ss -tulpn                          # Modern alternative to netstat

ip addr                            # Network interfaces (Linux)
ifconfig                           # Network interfaces (macOS/older)
```

---

## Permissions

### Understanding Permission Strings

```
rwx rwx rwx
│   │   │
│   │   └── Others (everyone else)
│   └────── Group
└────────── Owner (user)

r = read (4)
w = write (2)
x = execute (1)
```

### Changing Permissions

```bash
chmod 755 script.sh      # rwxr-xr-x (common for scripts)
chmod 644 file.txt       # rw-r--r-- (common for files)
chmod +x script.sh       # Add execute permission
chmod -w file.txt        # Remove write permission
chmod u+x,g+r file       # Specific changes
```

### Changing Ownership

```bash
chown user file.txt              # Change owner
chown user:group file.txt        # Change owner and group
chown -R user:group directory/   # Recursive
```

---

## Environment Variables

```bash
# View
echo $PATH                       # Show specific variable
echo $HOME
printenv                         # Show all variables

# Set (current session only)
export MY_VAR="value"
export PATH="$PATH:/new/path"

# Permanent (add to ~/.zshrc or ~/.bashrc)
echo 'export MY_VAR="value"' >> ~/.zshrc
source ~/.zshrc                  # Reload config
```

Common environment variables:

- `$PATH` - Directories to search for commands
- `$HOME` - Home directory
- `$USER` - Current username
- `$PWD` - Current directory
- `$SHELL` - Current shell

---

## 🏋️ Exercises

### Exercise 1: Navigation

```bash
# Create this structure and navigate around:
mkdir -p ~/devops-practice/{project1,project2,logs}
cd ~/devops-practice
touch project1/app.py project2/index.js
# Navigate using cd, cd .., cd -, etc.
```

### Exercise 2: Find and Grep

```bash
# Create some sample files:
echo "ERROR: Database connection failed" > ~/devops-practice/logs/app.log
echo "INFO: Server started" >> ~/devops-practice/logs/app.log
echo "ERROR: Timeout occurred" >> ~/devops-practice/logs/app.log

# Find all errors:
grep "ERROR" ~/devops-practice/logs/app.log

# Count errors:
grep -c "ERROR" ~/devops-practice/logs/app.log
```

### Exercise 3: Pipeline Magic

```bash
# Download a sample file and analyze it:
curl -s "https://raw.githubusercontent.com/dwyl/english-words/master/words.txt" > words.txt

# Count total words:
wc -l words.txt

# Find all words starting with 'dev':
grep "^dev" words.txt

# Find the 10 longest words:
awk '{ print length, $0 }' words.txt | sort -rn | head -10
```

---

## Command Cheatsheet

| Command    | Purpose                     |
| ---------- | --------------------------- | ----------- |
| `pwd`      | Print working directory     |
| `cd`       | Change directory            |
| `ls -la`   | List all files with details |
| `cat`      | Display file contents       |
| `grep`     | Search text patterns        |
| `find`     | Find files                  |
| `chmod`    | Change permissions          |
| `ps aux`   | List all processes          |
| `kill`     | Terminate process           |
| `curl`     | Make HTTP requests          |
| `          | `                           | Pipe output |
| `>` / `>>` | Redirect output             |

---

## 📚 More Resources

- [Linux Command Line Basics - Ubuntu](https://ubuntu.com/tutorials/command-line-for-beginners)
- [The Art of Command Line](https://github.com/jlevy/the-art-of-command-line)
- [Explain Shell](https://explainshell.com/) - Paste any command to understand it
- [ShellCheck](https://www.shellcheck.net/) - Script linter

---

## Next Steps

Now you're ready to dive into DevOps tools! Let's start with CI/CD.

👉 [Unit 3: Continuous Integration](../unit-3-ci/01-intro-to-ci.md)
