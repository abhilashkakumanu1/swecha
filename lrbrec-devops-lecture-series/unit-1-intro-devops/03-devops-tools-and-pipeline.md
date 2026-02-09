# DevOps Tools & the Delivery Pipeline

> 🎯 **Learning Objectives**:
>
> - Know the DevOps toolchain landscape
> - Understand Build & Delivery Automation
> - Learn about the delivery pipeline, bottlenecks, and code quality

---

## The DevOps Toolchain

Every phase of the DevOps lifecycle has tools. You don't need ALL of them — pick what fits your team.

```
  Plan          Code         Build        Test         Deploy       Monitor
  ----          ----         -----        ----         ------       -------
  Jira          Git          Maven        JUnit        Docker       Prometheus
  Trello        GitHub       Gradle       Selenium     K8s          Grafana
  Azure Boards  VS Code      npm          pytest       Ansible      ELK Stack
  Linear        GitLab       webpack      Cypress      Terraform    Datadog
                Bitbucket    Docker       SonarQube    ArgoCD       New Relic
```

> 💡 **Don't get overwhelmed!** Most teams use 5-7 tools total. In this course, we focus on: **Git, Jenkins, GitHub Actions, Docker, Ansible, and Kubernetes**.

---

## Build Automation

Build automation means **converting source code into a deployable artifact** without manual steps.

### Why Automate Builds?

```
Manual Build:                           Automated Build:
-------------                           ----------------
1. Open terminal                        1. git push
2. Pull latest code                        |
3. Install dependencies                 2. CI server triggers build
4. Compile code                            |
5. Run linter                           3. artifact ready!
6. Bundle assets
7. Create artifact
8. Hope you didn't miss a step...
```

### Build Tools by Language

| Language   | Build Tool           | Build Command                  |
| ---------- | -------------------- | ------------------------------ |
| Java       | Maven / Gradle       | `mvn package` / `gradle build` |
| JavaScript | npm / webpack / vite | `npm run build`                |
| Python     | setuptools / pip     | `python setup.py build`        |
| C/C++      | Make / CMake         | `make` / `cmake --build .`     |
| .NET       | MSBuild / dotnet CLI | `dotnet build`                 |
| Go         | go build             | `go build ./...`               |

---

## Delivery Automation

Delivery automation = **getting your build artifact to users automatically**.

### The Delivery Pipeline

```
+---------+   +---------+   +----------+   +----------+   +----------+
| Source  |-->|  Build  |-->|   Test   |-->|  Stage   |-->|   Prod   |
|  Code   |   |         |   |          |   |          |   |          |
|  (Git)  |   | Compile |   | Unit     |   | Deploy   |   | Deploy   |
|         |   | Package |   | Integr.  |   | to test  |   | to users |
|         |   | Lint    |   | E2E      |   | env      |   |          |
+---------+   +---------+   +----------+   +----------+   +----------+
     |             |              |              |              |
   trigger       ~2 min        ~5 min          ~3 min        ~2 min
  (git push)                                              ~ 12 min total
```

### Pipeline Stages in Detail

| Stage          | Purpose                           | Fail = ?              |
| -------------- | --------------------------------- | --------------------- |
| **Source**     | Code change triggers pipeline     | —                     |
| **Build**      | Compile & create artifact         | Code doesn't compile  |
| **Test**       | Automated test suites run         | Tests fail → fix bugs |
| **Stage**      | Deploy to staging (prod-like env) | Deployment issue      |
| **Production** | Deploy to users                   | Rollback!             |

---

## Identifying Bottlenecks 🍾

A bottleneck is any stage that **slows down** your delivery pipeline.

### Common Bottlenecks

```
Pipeline Speed:

Fast    ####  Build (2m)
Slow    ##########################  Tests (25m)  <-- BOTTLENECK!
Fast    ####  Deploy (2m)
Slow    ##################################  Manual QA (2 days) <-- BOTTLENECK!
Fast    ####  Release (2m)
```

### How to Fix Bottlenecks

| Bottleneck               | Solution                                  |
| ------------------------ | ----------------------------------------- |
| Slow builds              | Caching, parallel builds, better hardware |
| Slow tests               | Parallelize, mock external services       |
| Manual testing           | Automate! Selenium, Cypress, etc.         |
| Manual approvals         | Auto-approve for non-prod environments    |
| Environment setup        | Infrastructure as Code, containers        |
| "It works on my machine" | Docker — same environment everywhere      |

---

## Understanding Code Quality

Code quality isn't just about "does it work?" — it's about **maintainability, readability, and safety**.

### Code Quality Dimensions

```
            Code Quality

  Correctness     - Does it work?
  Readability     - Can others understand it?
  Maintainability - Easy to change?
  Performance     - Is it fast enough?
  Security        - Is it safe?
  Testability     - Can we test it?
  Code Coverage   - How much is tested?
```

### Static Code Analysis

Tools that analyze your code **without running it**:

| Tool           | What It Does                   | Languages     |
| -------------- | ------------------------------ | ------------- |
| **SonarQube**  | Comprehensive quality analysis | 30+ languages |
| **ESLint**     | JavaScript/TypeScript linting  | JS/TS         |
| **Pylint**     | Python code analysis           | Python        |
| **Checkstyle** | Java style checking            | Java          |

> 💡 **SonarQube** is the industry standard. We'll cover it more in Unit 2 with code coverage.

---

## Release Management

Release management is the process of **planning, scheduling, and controlling** software releases.

### Release Strategies

| Strategy          | How It Works                                        | Risk Level |
| ----------------- | --------------------------------------------------- | ---------- |
| **Big Bang**      | Deploy everything at once                           | 🔴 High    |
| **Rolling**       | Gradually replace old with new                      | 🟡 Medium  |
| **Blue-Green**    | Two identical environments, switch traffic          | 🟢 Low     |
| **Canary**        | Release to 5% of users first, then gradually to all | 🟢 Low     |
| **Feature Flags** | Deploy code but toggle features on/off              | 🟢 Low     |

### Blue-Green Deployment Example

```
Before:
  Users ──→ 🟦 Blue (v1.0 - Current)
             🟩 Green (idle)

Deploy v2.0 to Green:
  Users ──→ 🟦 Blue (v1.0 - Current)
             🟩 Green (v2.0 - Testing)

Switch traffic:
  Users ──→ 🟩 Green (v2.0 - Current) ✅
             🟦 Blue (v1.0 - Standby/Rollback)

If something breaks:
  Users ──→ 🟦 Blue (v1.0 - Rollback!) ✅
             🟩 Green (v2.0 - Fix it)
```

---

## Putting It All Together: A Real Example 🏗️

Imagine you work at a food delivery startup:

```
1. Product Owner creates story: "Add dark mode"
                    ↓
2. Developer picks it up from Jira board (Kanban)
                    ↓
3. Developer codes it in VS Code, pushes to Git
                    ↓
4. Jenkins CI pipeline triggers:
   ✅ Build passes
   ✅ Unit tests pass
   ✅ SonarQube: No new bugs, 85% coverage
                    ↓
5. Docker image created, pushed to registry
                    ↓
6. Deployed to staging (Kubernetes)
                    ↓
7. QA tests on staging → Looks good!
                    ↓
8. Canary release to 5% of users
                    ↓
9. Monitoring shows no errors → Roll out to 100%
                    ↓
10. 🎉 Users enjoy dark mode!
```

**Total time from code to production: 2 hours** (not 2 months!)

---

## Quick Recap

| Concept            | Key Takeaway                                |
| ------------------ | ------------------------------------------- |
| DevOps Toolchain   | Right tools for each phase, don't over-tool |
| Build Automation   | One command to build, every time, anywhere  |
| Delivery Pipeline  | Automated path from code to production      |
| Bottlenecks        | Find the slowest stage, fix it first        |
| Code Quality       | Measure it with tools like SonarQube        |
| Release Management | Use canary/blue-green to deploy safely      |
