# GitHub Actions

> 🎯 **Learning Objectives**:
>
> - Understand GitHub Actions architecture
> - Write workflows from scratch
> - Use the marketplace effectively
> - Master real-world CI/CD patterns

---

## Why GitHub Actions?

If you're using GitHub, Actions is often the simplest CI/CD solution:

- ✅ **Native Integration** - No extra setup, already in your repo
- ✅ **Free Tier** - Generous free minutes (2,000/month for free accounts)
- ✅ **YAML Syntax** - Easy to read and write
- ✅ **Marketplace** - Thousands of pre-built actions
- ✅ **Matrix Builds** - Test across multiple versions easily
- ✅ **Secrets Management** - Built-in, encrypted

> 💡 **This is what I use daily** - Most of my projects use GitHub Actions for CI/CD!

---

## Core Concepts

```
┌─────────────────────────────────────────────────────────────────────────┐
│                               WORKFLOW                                   │
│  .github/workflows/ci.yml                                               │
│                                                                          │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                            JOB: build                            │   │
│   │   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐        │   │
│   │   │  Step 1 │ → │  Step 2 │ → │  Step 3 │ → │  Step 4 │        │   │
│   │   │Checkout │   │ Install │   │  Build  │   │  Test   │        │   │
│   │   └─────────┘   └─────────┘   └─────────┘   └─────────┘        │   │
│   └─────────────────────────────────────────────────────────────────┘   │
│                                    │                                     │
│                                    ▼                                     │
│   ┌─────────────────────────────────────────────────────────────────┐   │
│   │                           JOB: deploy                            │   │
│   │   ┌─────────┐   ┌─────────┐                                     │   │
│   │   │  Setup  │ → │ Deploy  │                                     │   │
│   │   └─────────┘   └─────────┘                                     │   │
│   └─────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Terminology

| Concept      | Description                                                 |
| ------------ | ----------------------------------------------------------- |
| **Workflow** | A YAML file defining automation (`.github/workflows/*.yml`) |
| **Event**    | What triggers the workflow (push, PR, schedule, etc.)       |
| **Job**      | A set of steps that run on the same runner                  |
| **Step**     | Individual task within a job                                |
| **Action**   | Reusable unit (from marketplace or custom)                  |
| **Runner**   | Server that executes the workflow                           |

---

## Your First Workflow

### File Location

```
your-repo/
└── .github/
    └── workflows/
        └── ci.yml    ← Your workflow file
```

### Basic Workflow

```yaml
# .github/workflows/ci.yml
name: CI Pipeline

# When to run
on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

# What to do
jobs:
  build:
    # Which runner to use
    runs-on: ubuntu-latest

    # Steps to execute
    steps:
      # Step 1: Check out code
      - name: Checkout code
        uses: actions/checkout@v4

      # Step 2: Setup Node.js
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"

      # Step 3: Install dependencies
      - name: Install dependencies
        run: npm ci

      # Step 4: Run tests
      - name: Run tests
        run: npm test

      # Step 5: Build
      - name: Build
        run: npm run build
```

---

## Event Triggers

### Common Events

```yaml
on:
  # On push to specific branches
  push:
    branches: [main, develop]
    paths:
      - "src/**" # Only when src changes
      - "!**.md" # Ignore markdown files

  # On pull request
  pull_request:
    branches: [main]
    types: [opened, synchronize, reopened]

  # Manual trigger
  workflow_dispatch:
    inputs:
      environment:
        description: "Environment to deploy to"
        required: true
        default: "staging"

  # Scheduled (cron)
  schedule:
    - cron: "0 0 * * *" # Daily at midnight UTC

  # On release
  release:
    types: [published]
```

### Cron Syntax

```
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6)
│ │ │ │ │
│ │ │ │ │
* * * * *

Examples:
'0 0 * * *'     # Daily at midnight
'0 */6 * * *'   # Every 6 hours
'30 9 * * 1-5'  # Weekdays at 9:30 AM
```

---

## Steps & Actions

### Running Commands

```yaml
steps:
  # Single command
  - name: Single command
    run: echo "Hello World"

  # Multiple commands
  - name: Multiple commands
    run: |
      echo "Line 1"
      echo "Line 2"
      npm install
      npm test

  # Different shell
  - name: PowerShell on Windows
    run: Write-Host "Hello from PowerShell"
    shell: pwsh
```

### Using Marketplace Actions

```yaml
steps:
  # Official action
  - uses: actions/checkout@v4

  # Action with inputs
  - uses: actions/setup-node@v4
    with:
      node-version: "20"
      cache: "npm"

  # Community action
  - uses: docker/build-push-action@v5
    with:
      context: .
      push: true
      tags: myapp:latest
```

> 💡 **Find actions at**: https://github.com/marketplace?type=actions

### Popular Actions

| Action                          | Purpose                    |
| ------------------------------- | -------------------------- |
| `actions/checkout@v4`           | Clone your repo            |
| `actions/setup-node@v4`         | Setup Node.js              |
| `actions/setup-python@v5`       | Setup Python               |
| `actions/cache@v4`              | Cache dependencies         |
| `actions/upload-artifact@v4`    | Save build artifacts       |
| `docker/build-push-action@v5`   | Build & push Docker images |
| `peaceiris/actions-gh-pages@v3` | Deploy to GitHub Pages     |

---

## Environment Variables & Secrets

### Environment Variables

```yaml
# Global env
env:
  APP_NAME: my-application
  NODE_ENV: production

jobs:
  build:
    runs-on: ubuntu-latest

    # Job-level env
    env:
      DATABASE_HOST: localhost

    steps:
      - name: Use variables
        run: |
          echo "App: $APP_NAME"
          echo "Env: $NODE_ENV"
          echo "DB: $DATABASE_HOST"

        # Step-level env
        env:
          STEP_VAR: step-value
```

### Secrets

1. **Add secrets in GitHub**:
   - Repo → Settings → Secrets and variables → Actions → New secret

2. **Use in workflow**:

```yaml
steps:
  - name: Deploy
    run: ./deploy.sh
    env:
      API_KEY: ${{ secrets.API_KEY }}
      DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
```

> ⚠️ **Important**: Secrets are masked in logs but be careful not to echo them!

### GitHub Context Variables

```yaml
steps:
  - run: |
      echo "Repository: ${{ github.repository }}"
      echo "Branch: ${{ github.ref_name }}"
      echo "SHA: ${{ github.sha }}"
      echo "Actor: ${{ github.actor }}"
      echo "Event: ${{ github.event_name }}"
      echo "Run ID: ${{ github.run_id }}"
```

---

## Matrix Builds

Test across multiple versions/platforms simultaneously:

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}

    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
        node: [18, 20, 22]
        exclude:
          - os: windows-latest
            node: 18

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js ${{ matrix.node }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}

      - run: npm ci
      - run: npm test
```

This creates 8 parallel jobs (3 OS × 3 Node versions - 1 exclusion)!

---

## Job Dependencies & Artifacts

### Sequential Jobs

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build

      - name: Upload build
        uses: actions/upload-artifact@v4
        with:
          name: build-output
          path: dist/

  test:
    needs: build # Wait for build to complete
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Download build
        uses: actions/download-artifact@v4
        with:
          name: build-output
          path: dist/

      - run: npm test

  deploy:
    needs: [build, test] # Wait for both
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main' # Only on main
    steps:
      - run: echo "Deploying..."
```

---

## 🔧 Demo: Complete CI/CD Pipeline

```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  # ==================== LINT ====================
  lint:
    name: Lint Code
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"

      - run: npm ci
      - run: npm run lint

  # ==================== TEST ====================
  test:
    name: Run Tests
    runs-on: ubuntu-latest
    needs: lint

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"

      - run: npm ci

      - name: Run tests
        run: npm test
        env:
          DATABASE_URL: postgres://postgres:postgres@localhost:5432/test

  # ==================== BUILD ====================
  build:
    name: Build & Push Docker Image
    runs-on: ubuntu-latest
    needs: test
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'

    permissions:
      contents: read
      packages: write

    steps:
      - uses: actions/checkout@v4

      - name: Log in to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}

      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:latest
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.sha }}

  # ==================== DEPLOY ====================
  deploy:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: build
    environment: production # Requires approval

    steps:
      - name: Deploy to server
        run: |
          echo "Deploying ${{ github.sha }} to production..."
          # Add your deployment commands here
```

---

## Best Practices

### 1. Cache Dependencies

```yaml
- uses: actions/setup-node@v4
  with:
    node-version: "20"
    cache: "npm" # Built-in caching!

# Or manual caching
- uses: actions/cache@v4
  with:
    path: ~/.npm
    key: ${{ runner.os }}-npm-${{ hashFiles('**/package-lock.json') }}
    restore-keys: |
      ${{ runner.os }}-npm-
```

### 2. Use Reusable Workflows

```yaml
# .github/workflows/reusable-test.yml
name: Reusable Test Workflow
on:
  workflow_call:
    inputs:
      node-version:
        required: true
        type: string

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ inputs.node-version }}
      - run: npm ci && npm test

---
# In another workflow
jobs:
  call-tests:
    uses: ./.github/workflows/reusable-test.yml
    with:
      node-version: "20"
```

### 3. Fail Fast, Fix Fast

```yaml
strategy:
  fail-fast: true # Stop all jobs if one fails
  matrix:
    node: [18, 20, 22]
```

### 4. Use Environment Protection

Settings → Environments → New environment → Add required reviewers

```yaml
deploy:
  environment: production # Requires approval
```

---

## 🏋️ Exercises

### Exercise 1: Basic Workflow

Create a workflow that:

1. Triggers on push and PR
2. Runs on ubuntu-latest
3. Prints "Hello from GitHub Actions!"
4. Shows the git commit SHA

### Exercise 2: Node.js CI

Create a workflow for a Node.js project:

1. Checkout code
2. Setup Node.js with caching
3. Install dependencies
4. Run tests
5. Build the app

### Exercise 3: Matrix Testing

Extend Exercise 2 to test on:

- Node.js 18, 20, and 22
- Ubuntu and macOS

---

## Debugging Workflows

### Enable Debug Logging

1. Add secret `ACTIONS_RUNNER_DEBUG` = `true`
2. Add secret `ACTIONS_STEP_DEBUG` = `true`

### Manual Debug

```yaml
- name: Debug info
  run: |
    echo "GitHub context:"
    echo '${{ toJSON(github) }}'
    echo "Environment:"
    env
```

### Local Testing with `act`

Run workflows locally using [act](https://github.com/nektos/act):

```bash
# Install act
brew install act

# Run default workflow
act

# Run specific event
act pull_request

# List workflows
act -l
```

---

## Next Steps

👉 [GitLab CI](./04-gitlab-ci.md) - Another popular CI platform  
👉 [Hands-on Labs](./05-hands-on-labs.md) - Practice what you've learned

---

## 📚 Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [GitHub Actions Marketplace](https://github.com/marketplace?type=actions)
- [Workflow Syntax Reference](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [GitHub Skills - Actions](https://skills.github.com/)
- [GitHub Actions Examples](https://github.com/actions/starter-workflows)
