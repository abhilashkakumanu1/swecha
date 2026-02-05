# Introduction to Continuous Delivery (CD)

> 🎯 **Learning Objectives**:
>
> - Understand the difference between Continuous Delivery and Continuous Deployment
> - Learn the CD pipeline flow
> - Understand deployment strategies
> - Know why containers are essential for CD

---

## What is Continuous Delivery?

**Continuous Delivery (CD)** is the practice of keeping your codebase in a **deployable state at all times**. Every change that passes all pipeline stages can be released to production at any time.

### CD vs Continuous Deployment

```
┌─────────────────────────────────────────────────────────────────────────┐
│                     CONTINUOUS INTEGRATION                               │
│        Code → Build → Unit Test → Integration Test                       │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     CONTINUOUS DELIVERY                                  │
│        ... → Deploy to Staging → QA/UAT → [Manual Approval]             │
│                                                    │                     │
│                                          Production Ready                │
└─────────────────────────────────────────────────────────────────────────┘
                                                    │
                              OR                    ▼

┌─────────────────────────────────────────────────────────────────────────┐
│                     CONTINUOUS DEPLOYMENT                                │
│        ... → Deploy to Staging → Auto QA → [Auto Deploy to Production]  │
│                                                    │                     │
│                                       Automatic! No manual step          │
└─────────────────────────────────────────────────────────────────────────┘
```

| Continuous Delivery          | Continuous Deployment      |
| ---------------------------- | -------------------------- |
| Manual approval before prod  | Automatic deployment       |
| Every commit is _deployable_ | Every commit is _deployed_ |
| Common in enterprises        | Common in SaaS startups    |
| Lower risk                   | Requires robust testing    |

> 💡 **In reality**: Most companies do Continuous Delivery with frequent (but manual) production deploys.

---

## The CD Pipeline Flow

```
┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐
│  Build  │→ │  Test   │→ │ Package │→ │ Staging │→ │   QA    │→ │  Prod   │
│         │  │         │  │         │  │ Deploy  │  │   Test  │  │ Deploy  │
└─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────┘
     │            │            │            │            │            │
   Source      Tests       Docker        Deploy        Run          Deploy
   Code        Pass        Image        to Test      E2E/UAT      to Users
                                       Environment
```

### Key Stages

| Stage              | Purpose                    | Tools                         |
| ------------------ | -------------------------- | ----------------------------- |
| **Build**          | Compile/bundle code        | Maven, Gradle, npm, webpack   |
| **Test**           | Verify functionality       | JUnit, Jest, pytest, Selenium |
| **Package**        | Create deployable artifact | Docker, JAR, WAR, ZIP         |
| **Deploy Staging** | Deploy to test environment | Kubernetes, Docker Compose    |
| **QA/UAT**         | User acceptance tests      | Selenium, Cypress, manual     |
| **Deploy Prod**    | Release to users           | Same as staging (ideally)     |

---

## Why Containers for CD?

### The "Works on My Machine" Problem

```
Developer's Machine          Production Server
┌─────────────────┐         ┌─────────────────┐
│ Node.js 20      │    ≠    │ Node.js 14      │
│ Ubuntu 22.04    │         │ CentOS 7        │
│ npm 9.x         │         │ npm 6.x         │
│ Specific libs   │         │ Different libs  │
└─────────────────┘         └─────────────────┘
       "It works!"          "It doesn't work!" 😱
```

### Containers Solve This

```
Docker Container
┌─────────────────────────────────────────────┐
│  Your App + All Dependencies + Config       │
│  ┌───────────────────────────────────────┐  │
│  │ Node.js 20 | npm 9.x | Your code      │  │
│  │ All libraries | Exact same everywhere │  │
│  └───────────────────────────────────────┘  │
└─────────────────────────────────────────────┘

Runs EXACTLY the same on:
✓ Developer's laptop
✓ CI/CD pipeline
✓ Staging server
✓ Production server
```

---

## Deployment Strategies

### 1. Rolling Deployment

```
Time ──────────────────────────────────────────▶

Start:   [v1][v1][v1][v1]
Step 1:  [v2][v1][v1][v1]  ← Replace one instance
Step 2:  [v2][v2][v1][v1]  ← Replace another
Step 3:  [v2][v2][v2][v1]
End:     [v2][v2][v2][v2]  ← All updated
```

**Pros**: Zero downtime, gradual rollout  
**Cons**: Mixed versions during deploy

### 2. Blue-Green Deployment

```
Blue (Production)          Green (New Version)
┌─────────────────┐        ┌─────────────────┐
│  [v1][v1][v1]   │        │  [v2][v2][v2]   │
│                 │        │                 │
│  ← Traffic      │        │  Testing...     │
└─────────────────┘        └─────────────────┘

After testing, switch traffic:

┌─────────────────┐        ┌─────────────────┐
│  [v1][v1][v1]   │        │  [v2][v2][v2]   │
│                 │        │                 │
│  Standby        │        │  ← Traffic      │
└─────────────────┘        └─────────────────┘
```

**Pros**: Instant rollback, full testing before switch  
**Cons**: Double infrastructure cost

### 3. Canary Deployment

```
Production                     Canary (small % of traffic)
┌─────────────────┐           ┌─────┐
│  [v1][v1][v1]   │           │[v2] │
│                 │           │     │
│  90% traffic    │           │ 10% │
└─────────────────┘           └─────┘

Monitor canary... if good, gradually increase:

┌─────────────────┐           ┌─────────────────┐
│  [v2][v2][v2]   │           │                 │
│                 │           │  (retired)      │
│  100% traffic   │           │                 │
└─────────────────┘           └─────────────────┘
```

**Pros**: Test with real traffic, catch issues early  
**Cons**: Complex routing, monitoring required

---

## CD Pipeline Example

### GitHub Actions CD Pipeline

```yaml
name: CD Pipeline

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build Docker image
        run: docker build -t myapp:${{ github.sha }} .

      - name: Push to registry
        run: |
          docker tag myapp:${{ github.sha }} ghcr.io/user/myapp:${{ github.sha }}
          docker push ghcr.io/user/myapp:${{ github.sha }}

  deploy-staging:
    needs: build
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - name: Deploy to staging
        run: |
          # Deploy using kubectl, docker-compose, or your tool
          echo "Deploying ${{ github.sha }} to staging"

  test-staging:
    needs: deploy-staging
    runs-on: ubuntu-latest
    steps:
      - name: Run E2E tests
        run: |
          npm run test:e2e -- --url https://staging.example.com

  deploy-production:
    needs: test-staging
    runs-on: ubuntu-latest
    environment: production # Requires approval!
    steps:
      - name: Deploy to production
        run: |
          echo "Deploying ${{ github.sha }} to production"
```

---

## What You'll Learn in This Unit

1. **Docker Fundamentals** - Containerization basics
2. **Docker Compose** - Multi-container applications
3. **Testing with Selenium** - Browser automation for CD
4. **Hands-on Labs** - Real deployment pipelines

---

## Next Steps

Let's dive into Docker:

👉 [Docker Fundamentals](./02-docker-fundamentals.md)

---

## 📚 Resources

- [Continuous Delivery - Martin Fowler](https://martinfowler.com/bliki/ContinuousDelivery.html)
- [The DevOps Handbook](https://itrevolution.com/book/the-devops-handbook/)
- [Deployment Strategies - Kubernetes](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/#strategy)
