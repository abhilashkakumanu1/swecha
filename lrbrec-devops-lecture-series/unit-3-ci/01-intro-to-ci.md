# Introduction to Continuous Integration (CI)

> 🎯 **Learning Objectives**:
>
> - Understand what CI is and why it matters
> - Learn the core principles of Build Automation
> - Know the different CI tools and when to use them

---

## What is Continuous Integration?

**Continuous Integration (CI)** is a development practice where developers frequently integrate their code changes into a shared repository — ideally multiple times a day. Each integration is verified by an automated build and automated tests.

### The Problem CI Solves

#### Without CI (The Old Days 😰)

```
Developer A works on Feature X for 2 weeks
Developer B works on Feature Y for 2 weeks
                    ↓
    They try to merge... 💥 MERGE HELL!
                    ↓
   Spend 3 more days fixing conflicts
                    ↓
   Finally merged, but... it doesn't work!
   "But it works on my machine!" 🤷
```

#### With CI (The DevOps Way 😎)

```
Developer A commits small changes daily
Developer B commits small changes daily
                    ↓
   Each commit triggers automated build & tests
                    ↓
   Problems caught immediately (while context is fresh)
                    ↓
   Always have a working, integrated codebase
```

---

## CI Core Principles

### 1. Maintain a Single Source Repository

- All code in version control (Git!)
- Everything needed to build: code, tests, scripts, configs
- One source of truth

### 2. Automate the Build

```bash
# Instead of:
# "Run npm install, then run gulp, then webpack, then copy files..."

# Just:
npm run build
# or
make build
```

### 3. Make the Build Self-Testing

Every build should run tests automatically:

```bash
npm run build && npm run test
```

### 4. Everyone Commits Frequently

- At least once a day
- Smaller commits = easier to debug
- Less merge conflicts

### 5. Every Commit Should Build on CI

Not just locally — on the CI server with a clean environment:

```
git push → CI Server picks up → Build → Test → Report
```

### 6. Keep the Build Fast

- Under 10 minutes is ideal
- Faster feedback = faster fixes
- Parallelize when possible

### 7. Fix Broken Builds Immediately

- Red build = Priority #1
- Don't push more code on a broken build
- The person who broke it should fix it

---

## The CI Pipeline

```
┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│  Code   │ → │  Build  │ → │  Test   │ → │  Lint   │ → │ Artifact│
│ Commit  │    │         │    │         │    │ & Scan  │    │ Storage │
└─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘
     │                                                           │
     │              ← Feedback (Pass/Fail) ←                    │
     │                                                           │
     └───────────────────────────────────────────────────────────┘
```

### Typical CI Pipeline Stages

| Stage                | Purpose                    | Tools/Examples                                         |
| -------------------- | -------------------------- | ------------------------------------------------------ |
| **Checkout**         | Get the code               | `git clone`                                            |
| **Install**          | Get dependencies           | `npm install`, `pip install`, `mvn dependency:resolve` |
| **Build**            | Compile/bundle             | `npm run build`, `mvn package`, `docker build`         |
| **Unit Test**        | Test individual components | Jest, JUnit, pytest                                    |
| **Integration Test** | Test components together   | Supertest, TestContainers                              |
| **Lint**             | Code style checks          | ESLint, Pylint, SonarQube                              |
| **Security Scan**    | Find vulnerabilities       | Snyk, OWASP, Trivy                                     |
| **Artifact**         | Store built output         | Docker Registry, Artifactory, S3                       |

---

## CI Tools Landscape

### Self-Hosted CI Servers

| Tool          | Language | Best For                                     |
| ------------- | -------- | -------------------------------------------- |
| **Jenkins**   | Java     | Traditional enterprises, maximum flexibility |
| **GitLab CI** | Ruby     | GitLab users, all-in-one solution            |
| **TeamCity**  | Java     | JetBrains users, .NET projects               |
| **Drone**     | Go       | Container-native, lightweight                |

### Cloud-Based CI/CD

| Tool                | Platform     | Best For                          |
| ------------------- | ------------ | --------------------------------- |
| **GitHub Actions**  | GitHub       | GitHub repos, great free tier     |
| **GitLab CI/CD**    | GitLab       | GitLab repos, integrated          |
| **CircleCI**        | Any Git      | Fast builds, good VCS integration |
| **Travis CI**       | Any Git      | Open source projects              |
| **Azure Pipelines** | Azure DevOps | Microsoft ecosystem               |
| **AWS CodeBuild**   | AWS          | AWS-native projects               |

### What We'll Cover

In this course, we'll focus on:

1. **Jenkins** - Industry standard, required by syllabus
2. **GitHub Actions** - Modern, popular, free (instructor's daily driver)
3. **GitLab CI** - Popular in enterprises (instructor's daily driver)

> 💡 **Reality Check**: The concepts are the same across all tools. Once you understand one, learning others is just syntax!

---

## Build Automation

### What is Build Automation?

Build automation means using tools to:

1. Compile source code into executables
2. Run tests automatically
3. Package the application
4. All with a single command or trigger

### Why Automate?

| Manual Build              | Automated Build             |
| ------------------------- | --------------------------- |
| "Did you run the tests?"  | Tests always run            |
| "Which version of node?"  | Defined in config           |
| "Works on my machine"     | Same environment every time |
| Takes 30 mins of clicking | Takes 5 mins, zero effort   |

### Build Tool Examples

**JavaScript/Node.js:**

```bash
npm run build    # Uses scripts in package.json
```

**Java:**

```bash
mvn clean package    # Maven
gradle build         # Gradle
```

**Python:**

```bash
python setup.py build
pip wheel .
```

**Docker (language-agnostic):**

```bash
docker build -t myapp:latest .
```

---

## 🏋️ Quick Exercise: Understand CI

Think about a project you've worked on:

1. How did you build it?
2. How long did it take to set up a new developer?
3. How did you know if tests passed before merging?

Now imagine automating all of that...

---

## What's Next

Let's get hands-on with CI tools:

1. 👉 [Jenkins Fundamentals](./02-jenkins-fundamentals.md) - The classic, industry-standard CI server
2. 👉 [GitHub Actions](./03-github-actions.md) - Modern, cloud-based CI (my daily driver!)
3. 👉 [GitLab CI](./04-gitlab-ci.md) - Enterprise favorite

---

## 📚 Resources

- [Martin Fowler's CI Article](https://martinfowler.com/articles/continuousIntegration.html) - The original definition
- [CI/CD Explained - Atlassian](https://www.atlassian.com/continuous-delivery/continuous-integration)
- [The DevOps Handbook](https://itrevolution.com/book/the-devops-handbook/) - Deep dive into practices
