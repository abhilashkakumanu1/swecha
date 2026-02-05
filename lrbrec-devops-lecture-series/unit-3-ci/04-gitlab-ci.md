# GitLab CI/CD

> 🎯 **Learning Objectives**:
>
> - Understand GitLab CI/CD architecture
> - Write `.gitlab-ci.yml` pipelines
> - Master stages, jobs, and artifacts
> - Compare with GitHub Actions

---

## Why GitLab CI/CD?

GitLab CI/CD is popular in enterprises because:

- ✅ **Fully Integrated** - CI/CD built into GitLab (not a separate product)
- ✅ **Self-Hosted Option** - Run on your own infrastructure
- ✅ **Kubernetes Native** - Great K8s integration (Auto DevOps)
- ✅ **Security Built-in** - SAST, DAST, container scanning
- ✅ **Mature & Stable** - Used by large enterprises

> 💡 **This is what I use at work** - Many enterprise clients use GitLab for its all-in-one DevSecOps platform!

---

## Core Concepts

```
┌─────────────────────────────────────────────────────────────────────────┐
│                            PIPELINE                                      │
│                                                                          │
│   ┌──────────────────────────────────────────────────────────────────┐  │
│   │                         STAGE: build                              │  │
│   │   ┌─────────────┐                                                 │  │
│   │   │  JOB: build │                                                 │  │
│   │   └─────────────┘                                                 │  │
│   └──────────────────────────────────────────────────────────────────┘  │
│                                    │                                     │
│                                    ▼                                     │
│   ┌──────────────────────────────────────────────────────────────────┐  │
│   │                         STAGE: test                               │  │
│   │   ┌─────────────┐   ┌─────────────┐   ┌─────────────┐            │  │
│   │   │ JOB: unit   │   │ JOB: lint   │   │ JOB: integ  │            │  │
│   │   └─────────────┘   └─────────────┘   └─────────────┘            │  │
│   └──────────────────────────────────────────────────────────────────┘  │
│                                    │                                     │
│                                    ▼                                     │
│   ┌──────────────────────────────────────────────────────────────────┐  │
│   │                        STAGE: deploy                              │  │
│   │   ┌─────────────┐                                                 │  │
│   │   │ JOB: deploy │                                                 │  │
│   │   └─────────────┘                                                 │  │
│   └──────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘

Jobs in the same stage run in PARALLEL
Stages run SEQUENTIALLY
```

### Terminology

| Concept      | Description                                  |
| ------------ | -------------------------------------------- |
| **Pipeline** | Complete CI/CD definition (`.gitlab-ci.yml`) |
| **Stage**    | Group of jobs (build, test, deploy)          |
| **Job**      | Smallest unit of work (runs on a runner)     |
| **Runner**   | Agent that executes jobs                     |
| **Artifact** | Files passed between jobs/stages             |

---

## GitLab Runners

### Types of Runners

| Type                | Description                                 |
| ------------------- | ------------------------------------------- |
| **Shared Runners**  | Provided by GitLab.com (free tier included) |
| **Group Runners**   | Shared within a group                       |
| **Project Runners** | Dedicated to one project                    |

### Runner Executors

| Executor       | Best For                       |
| -------------- | ------------------------------ |
| **Docker**     | Reproducible builds, isolation |
| **Shell**      | Simple setups, legacy systems  |
| **Kubernetes** | Scalable, cloud-native         |

---

## Your First Pipeline

### File Location

```
your-repo/
└── .gitlab-ci.yml    ← Pipeline definition file
```

### Basic Pipeline

```yaml
# .gitlab-ci.yml

# Define stages (order matters!)
stages:
  - build
  - test
  - deploy

# Variables (global)
variables:
  APP_NAME: "my-application"

# Jobs
build-job:
  stage: build
  image: node:20
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour

test-job:
  stage: test
  image: node:20
  script:
    - npm ci
    - npm test

deploy-job:
  stage: deploy
  script:
    - echo "Deploying $APP_NAME..."
  only:
    - main
```

---

## Pipeline Configuration

### Images

```yaml
# Global image (used by all jobs)
image: node:20

# Job-specific image
build:
  image: node:20-alpine
  script:
    - npm ci

# Use Docker-in-Docker
docker-build:
  image: docker:24
  services:
    - docker:24-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  script:
    - docker build -t myapp .
```

### Services

```yaml
test:
  image: node:20
  services:
    - postgres:15
    - redis:7
  variables:
    POSTGRES_DB: test
    POSTGRES_USER: test
    POSTGRES_PASSWORD: test
    DATABASE_URL: "postgres://test:test@postgres:5432/test"
  script:
    - npm test
```

### Variables

```yaml
# Global variables
variables:
  NODE_ENV: "production"

# Protected/Masked (set in GitLab UI)
# Settings → CI/CD → Variables
# - Protected: Only on protected branches
# - Masked: Hidden in logs

# Job-level variables
deploy:
  variables:
    DEPLOY_ENV: "staging"
  script:
    - echo "Deploying to $DEPLOY_ENV"
```

---

## Scripts & Commands

```yaml
job:
  script:
    # Single command
    - npm install

    # Multi-line command
    - |
      echo "Starting build..."
      npm run build
      echo "Build complete!"

    # Using variables
    - echo "Building $CI_PROJECT_NAME"
    - echo "Commit: $CI_COMMIT_SHA"

  # Commands before main script
  before_script:
    - echo "Setting up..."
    - npm ci

  # Commands after main script (runs even on failure)
  after_script:
    - echo "Cleaning up..."
    - rm -rf node_modules
```

### Predefined Variables

| Variable               | Description             |
| ---------------------- | ----------------------- |
| `$CI_PROJECT_NAME`     | Project name            |
| `$CI_COMMIT_SHA`       | Full commit SHA         |
| `$CI_COMMIT_SHORT_SHA` | First 8 chars of SHA    |
| `$CI_COMMIT_BRANCH`    | Branch name             |
| `$CI_PIPELINE_ID`      | Pipeline ID             |
| `$CI_JOB_ID`           | Job ID                  |
| `$CI_REGISTRY_IMAGE`   | Container registry path |

Full list: https://docs.gitlab.com/ee/ci/variables/predefined_variables.html

---

## Artifacts & Caching

### Artifacts (Pass Between Jobs)

```yaml
build:
  stage: build
  script:
    - npm run build
  artifacts:
    paths:
      - dist/
      - coverage/
    reports:
      junit: junit.xml
    expire_in: 1 week
    when: always # or on_success, on_failure

test:
  stage: test
  script:
    - ls dist/ # Artifacts from 'build' are available
    - npm test
```

### Cache (Speed Up Builds)

```yaml
# Global cache
cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - node_modules/
    - .npm/

# Job-specific cache
build:
  cache:
    key:
      files:
        - package-lock.json
    paths:
      - node_modules/
  script:
    - npm ci
    - npm run build
```

> 💡 **Artifacts vs Cache**:
>
> - **Artifacts**: Pass files between jobs in the same pipeline
> - **Cache**: Speed up jobs across different pipelines

---

## Job Control

### Only/Except (Legacy)

```yaml
deploy-staging:
  script:
    - deploy-to-staging.sh
  only:
    - develop
  except:
    - schedules

deploy-production:
  script:
    - deploy-to-prod.sh
  only:
    - main
    - tags
```

### Rules (Modern - Recommended)

```yaml
deploy:
  script:
    - deploy.sh
  rules:
    # Deploy on main branch
    - if: $CI_COMMIT_BRANCH == "main"
      when: always

    # Deploy on tags
    - if: $CI_COMMIT_TAG
      when: always

    # Manual deploy on other branches
    - when: manual
      allow_failure: true

test:
  rules:
    # Skip if commit message contains [skip ci]
    - if: $CI_COMMIT_MESSAGE =~ /\[skip ci\]/
      when: never

    # Run on merge requests
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"

    # Default: run
    - when: on_success
```

### Manual Jobs

```yaml
deploy-production:
  stage: deploy
  script:
    - deploy-to-prod.sh
  when: manual # Requires manual trigger
  allow_failure: false # Block pipeline until approved
```

---

## Parallel Execution

### Parallel Keyword

```yaml
test:
  parallel: 3 # Creates 3 parallel jobs
  script:
    - npm test --shard=$CI_NODE_INDEX/$CI_NODE_TOTAL
```

### Matrix (Multiple Configurations)

```yaml
test:
  parallel:
    matrix:
      - NODE_VERSION: ["18", "20", "22"]
        DB: ["postgres", "mysql"]
  image: node:${NODE_VERSION}
  script:
    - npm test
```

This creates 6 jobs (3 Node versions × 2 databases)!

---

## 🔧 Demo: Complete Pipeline

```yaml
# .gitlab-ci.yml

stages:
  - lint
  - test
  - build
  - deploy

# Global configuration
default:
  image: node:20-alpine
  cache:
    key:
      files:
        - package-lock.json
    paths:
      - node_modules/

variables:
  npm_config_cache: "$CI_PROJECT_DIR/.npm"

# ==================== LINT ====================
lint:
  stage: lint
  before_script:
    - npm ci --prefer-offline
  script:
    - npm run lint
  allow_failure: false

# ==================== TEST ====================
unit-tests:
  stage: test
  services:
    - postgres:15
  variables:
    POSTGRES_DB: test
    POSTGRES_USER: runner
    POSTGRES_PASSWORD: runner
    DATABASE_URL: "postgres://runner:runner@postgres:5432/test"
  before_script:
    - npm ci --prefer-offline
  script:
    - npm run test:unit -- --coverage
  coverage: '/Lines\s*:\s*(\d+\.?\d*)%/'
  artifacts:
    reports:
      junit: junit.xml
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml
    paths:
      - coverage/
    expire_in: 1 week

integration-tests:
  stage: test
  before_script:
    - npm ci --prefer-offline
  script:
    - npm run test:integration
  allow_failure: true

# ==================== BUILD ====================
build:
  stage: build
  before_script:
    - npm ci --prefer-offline
  script:
    - npm run build
    - echo "Build completed at $(date)" > dist/build-info.txt
  artifacts:
    paths:
      - dist/
    expire_in: 1 day

# Docker build
docker-build:
  stage: build
  image: docker:24
  services:
    - docker:24-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
  script:
    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA .
    - docker build -t $CI_REGISTRY_IMAGE:latest .
    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA
    - docker push $CI_REGISTRY_IMAGE:latest
  rules:
    - if: $CI_COMMIT_BRANCH == "main"

# ==================== DEPLOY ====================
deploy-staging:
  stage: deploy
  script:
    - echo "Deploying to staging..."
    - echo "Version: $CI_COMMIT_SHORT_SHA"
  environment:
    name: staging
    url: https://staging.example.com
  rules:
    - if: $CI_COMMIT_BRANCH == "develop"

deploy-production:
  stage: deploy
  script:
    - echo "Deploying to production..."
    - echo "Version: $CI_COMMIT_SHORT_SHA"
  environment:
    name: production
    url: https://example.com
  when: manual
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
```

---

## Environments & Deployments

```yaml
deploy:
  environment:
    name: production
    url: https://myapp.com
    on_stop: stop-production # Job to run when stopping
    auto_stop_in: 1 week # Auto-stop after time
  script:
    - deploy.sh

stop-production:
  environment:
    name: production
    action: stop
  script:
    - cleanup.sh
  when: manual
```

View environments in GitLab: Operate → Environments

---

## GitLab vs GitHub Actions

| Feature           | GitLab CI             | GitHub Actions              |
| ----------------- | --------------------- | --------------------------- |
| **Config File**   | `.gitlab-ci.yml`      | `.github/workflows/*.yml`   |
| **Stages**        | Explicit `stages:`    | Implicit via `needs:`       |
| **Parallel Jobs** | Same stage = parallel | Independent jobs = parallel |
| **Runners**       | GitLab Runners        | GitHub Runners              |
| **Images**        | `image:` keyword      | `container:` or `runs-on:`  |
| **Secrets**       | CI/CD Variables       | Repository Secrets          |
| **Artifacts**     | `artifacts:`          | `actions/upload-artifact`   |

### Syntax Comparison

**GitLab CI:**

```yaml
test:
  stage: test
  image: node:20
  script:
    - npm ci
    - npm test
  only:
    - main
```

**GitHub Actions:**

```yaml
test:
  runs-on: ubuntu-latest
  container: node:20
  steps:
    - uses: actions/checkout@v4
    - run: npm ci && npm test
  if: github.ref == 'refs/heads/main'
```

---

## 🏋️ Exercises

### Exercise 1: Basic Pipeline

Create a `.gitlab-ci.yml` that:

1. Has build, test, deploy stages
2. Prints "Hello GitLab CI!" in each job
3. Only deploys on main branch

### Exercise 2: With Services

Create a pipeline that:

1. Uses PostgreSQL service
2. Runs database migrations
3. Runs tests against the database

### Exercise 3: Docker Build

Create a pipeline that:

1. Builds a Docker image
2. Pushes to GitLab Container Registry
3. Only on main branch

---

## Debugging Pipelines

### Pipeline Editor

GitLab → Build → Pipeline Editor

- Syntax validation
- Visual preview
- Lint errors shown

### CI Lint API

```bash
curl -X POST \
  --header "PRIVATE-TOKEN: $TOKEN" \
  --header "Content-Type: application/json" \
  --data '{"content": "'"$(cat .gitlab-ci.yml)"'"}' \
  "https://gitlab.com/api/v4/ci/lint"
```

### Debug Mode

```yaml
variables:
  CI_DEBUG_TRACE: "true" # Very verbose output
```

---

## Next Steps

👉 [Hands-on Labs](./05-hands-on-labs.md) - Practice CI across all tools

---

## 📚 Resources

- [GitLab CI/CD Documentation](https://docs.gitlab.com/ee/ci/)
- [.gitlab-ci.yml Reference](https://docs.gitlab.com/ee/ci/yaml/)
- [CI/CD Examples](https://docs.gitlab.com/ee/ci/examples/)
- [Predefined Variables](https://docs.gitlab.com/ee/ci/variables/predefined_variables.html)
- [GitLab Runner Documentation](https://docs.gitlab.com/runner/)
