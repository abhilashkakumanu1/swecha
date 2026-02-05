# Jenkins Fundamentals

> 🎯 **Learning Objectives**:
>
> - Understand Jenkins architecture (Master-Agent)
> - Set up Jenkins locally or on Killercoda
> - Create your first Jenkins pipeline
> - Manage builds, users, and configurations

---

## What is Jenkins?

Jenkins is an open-source automation server written in Java. It's the most widely-used CI/CD tool in the industry.

### Key Features

- **Open Source** - Free, huge community
- **Plugin Ecosystem** - 1800+ plugins for everything
- **Platform Agnostic** - Runs on any OS
- **Distributed Builds** - Scale with agents
- **Pipeline as Code** - Jenkinsfile

### When to Use Jenkins?

✅ Enterprise environments with complex needs  
✅ Legacy systems integration  
✅ Need for maximum customization  
✅ On-premise requirements (no cloud)

❌ Simple projects (might be overkill)  
❌ GitHub-only projects (Actions is simpler)  
❌ Want zero maintenance (use cloud CI)

---

## Jenkins Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           JENKINS MASTER                                 │
│  ┌─────────────────────────────────────────────────────────────────┐   │
│  │  • Manages configuration                                         │   │
│  │  • Schedules jobs                                                │   │
│  │  • Monitors agents                                               │   │
│  │  • Serves web UI                                                 │   │
│  │  • Stores build history                                          │   │
│  └─────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
          ┌────────────────────────┼────────────────────────┐
          │                        │                        │
          ▼                        ▼                        ▼
   ┌─────────────┐          ┌─────────────┐          ┌─────────────┐
   │   Agent 1   │          │   Agent 2   │          │   Agent 3   │
   │  (Linux)    │          │  (Windows)  │          │  (Docker)   │
   │             │          │             │          │             │
   │ Runs builds │          │ Runs builds │          │ Runs builds │
   └─────────────┘          └─────────────┘          └─────────────┘
```

### Components

| Component             | Role                                             |
| --------------------- | ------------------------------------------------ |
| **Master/Controller** | Brain of Jenkins - schedules, manages, serves UI |
| **Agent/Node/Slave**  | Executes the actual builds                       |
| **Executor**          | A slot on an agent that runs one build           |
| **Job/Project**       | A configured task (e.g., "Build my app")         |
| **Build**             | One execution of a job                           |
| **Pipeline**          | Multi-stage job defined as code                  |

---

## 🔧 Demo: Setting Up Jenkins

### Option 1: Killercoda (Recommended for Learning)

Go to: **https://killercoda.com/jenkins/scenario/jenkins-run**

Pre-configured Jenkins environment in your browser!

### Option 2: Docker (Local)

```bash
# Create a network for Jenkins
docker network create jenkins

# Run Jenkins
docker run -d \
  --name jenkins \
  --network jenkins \
  -p 8080:8080 \
  -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  jenkins/jenkins:lts

# Get the initial admin password
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
```

Then open: **http://localhost:8080**

### Option 3: Native Installation

```bash
# macOS with Homebrew
brew install jenkins-lts
brew services start jenkins-lts

# Ubuntu/Debian
sudo apt update
sudo apt install openjdk-17-jdk
wget -q -O - https://pkg.jenkins.io/debian/jenkins.io-2023.key | sudo apt-key add -
sudo sh -c 'echo deb https://pkg.jenkins.io/debian-stable binary/ > /etc/apt/sources.list.d/jenkins.list'
sudo apt update
sudo apt install jenkins
sudo systemctl start jenkins
```

---

## Initial Jenkins Setup

### First-Time Setup Wizard

1. **Unlock Jenkins**: Enter the initial admin password
2. **Install Plugins**: Choose "Install suggested plugins"
3. **Create Admin User**: Set up your first user
4. **Instance Configuration**: Set Jenkins URL

### Essential Plugins

After initial setup, install these:

| Plugin              | Purpose                   |
| ------------------- | ------------------------- |
| **Pipeline**        | Modern pipeline jobs      |
| **Git**             | Git integration           |
| **GitHub**          | GitHub webhooks           |
| **Docker Pipeline** | Docker integration        |
| **Blue Ocean**      | Modern UI                 |
| **Credentials**     | Secure credential storage |

To install: `Manage Jenkins → Plugins → Available plugins`

---

## Job Types

### 1. Freestyle Project (Legacy)

- GUI-based configuration
- Good for simple tasks
- Limited, not recommended for complex workflows

### 2. Pipeline (Recommended) ⭐

- Defined in code (Jenkinsfile)
- Version controlled with your repo
- Complex workflows supported

### 3. Multibranch Pipeline

- Auto-discovers branches
- Runs pipeline for each branch
- Perfect for PR-based workflows

---

## 🔧 Demo: Creating a Freestyle Job

1. **New Item** → Enter name → Select "Freestyle project"
2. **Source Code Management** → Git → Enter repo URL
3. **Build Triggers** → Poll SCM or GitHub webhook
4. **Build Environment** → Add any wrappers needed
5. **Build Steps** → Execute shell:

```bash
echo "Hello from Jenkins!"
echo "Building at $(date)"
echo "Workspace: $WORKSPACE"
ls -la
```

6. **Post-build Actions** → Archive artifacts, send notifications

---

## Pipeline as Code - Jenkinsfile

### Why Jenkinsfile?

- ✅ Version controlled (in your repo!)
- ✅ Code review for pipeline changes
- ✅ Single source of truth
- ✅ Portable across Jenkins instances

### Basic Jenkinsfile Structure

```groovy
// Declarative Pipeline (Recommended)
pipeline {
    agent any

    stages {
        stage('Build') {
            steps {
                echo 'Building the application...'
                sh 'npm install'
                sh 'npm run build'
            }
        }

        stage('Test') {
            steps {
                echo 'Running tests...'
                sh 'npm test'
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying...'
                sh 'npm run deploy'
            }
        }
    }

    post {
        success {
            echo 'Pipeline succeeded!'
        }
        failure {
            echo 'Pipeline failed!'
        }
    }
}
```

### Pipeline Syntax Elements

```groovy
pipeline {
    // WHERE to run
    agent any                    // Run on any available agent
    agent { label 'linux' }      // Run on agent with 'linux' label
    agent { docker 'node:18' }   // Run in Docker container

    // ENVIRONMENT variables
    environment {
        APP_NAME = 'my-app'
        VERSION = '1.0.0'
    }

    // WHAT to do
    stages {
        stage('Stage Name') {
            // Conditions
            when {
                branch 'main'
            }

            steps {
                sh 'command'           // Run shell
                echo 'message'         // Print message
                git url: '...'         // Clone repo
                withCredentials([...]) // Use secrets
            }
        }
    }

    // AFTER pipeline completes
    post {
        always { }       // Always run
        success { }      // On success
        failure { }      // On failure
        cleanup { }      // Cleanup actions
    }
}
```

---

## 🔧 Demo: Creating a Pipeline Job

### Step 1: Create a Sample Repo

Create a new repo with this Jenkinsfile:

```groovy
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Info') {
            steps {
                sh 'echo "Node version: $(node --version)"'
                sh 'echo "Current directory: $(pwd)"'
                sh 'ls -la'
            }
        }

        stage('Build') {
            steps {
                echo 'Simulating build...'
                sh 'sleep 3'
                echo 'Build complete!'
            }
        }

        stage('Test') {
            parallel {
                stage('Unit Tests') {
                    steps {
                        echo 'Running unit tests...'
                        sh 'sleep 2'
                    }
                }
                stage('Integration Tests') {
                    steps {
                        echo 'Running integration tests...'
                        sh 'sleep 2'
                    }
                }
            }
        }
    }

    post {
        success {
            echo '✅ Pipeline completed successfully!'
        }
        failure {
            echo '❌ Pipeline failed!'
        }
    }
}
```

### Step 2: Create Pipeline Job in Jenkins

1. **New Item** → "My Pipeline" → **Pipeline**
2. **Pipeline** section → Definition: "Pipeline script from SCM"
3. **SCM**: Git → Enter repo URL
4. **Script Path**: Jenkinsfile
5. **Save** and **Build Now**

---

## Managing Builds

### Build Dashboard

- **Build History**: Left sidebar shows all builds
- **Console Output**: Click build → Console Output
- **Blue Ocean**: Modern pipeline visualization

### Common Build Actions

| Action               | How                             |
| -------------------- | ------------------------------- |
| **Trigger Manually** | Click "Build Now"               |
| **Trigger via URL**  | `http://jenkins/job/NAME/build` |
| **Cancel Build**     | Click X on running build        |
| **Delete Build**     | Build → Delete this build       |
| **Keep Build**       | Build → Keep this build forever |

### Build Triggers

```groovy
pipeline {
    triggers {
        // Poll SCM every 5 minutes
        pollSCM('H/5 * * * *')

        // Cron schedule (build every day at midnight)
        cron('0 0 * * *')

        // GitHub webhooks (configure in GitHub repo settings)
        githubPush()
    }
}
```

---

## User Management

### Security Setup

`Manage Jenkins → Security`

| Setting             | Recommendation                             |
| ------------------- | ------------------------------------------ |
| **Security Realm**  | Jenkins' own user database (or LDAP/OAuth) |
| **Authorization**   | Matrix-based security                      |
| **CSRF Protection** | Keep enabled!                              |

### Creating Users

`Manage Jenkins → Users → Create User`

### Role-Based Access

With **Role-based Authorization Strategy** plugin:

1. Define roles (Admin, Developer, Viewer)
2. Assign permissions to roles
3. Assign users to roles

---

## Jenkins on Agents/Slaves

### Why Agents?

- Master for orchestration only
- Agents for heavy lifting
- Different environments (Linux, Windows, Mac)
- Scale horizontally

### Setting Up an Agent

1. `Manage Jenkins → Nodes → New Node`
2. Enter name and select "Permanent Agent"
3. Configure:
   - Remote root directory: `/home/jenkins`
   - Labels: `linux docker`
   - Launch method: SSH or JNLP

### Using Agents in Pipeline

```groovy
pipeline {
    agent { label 'linux' }  // Specific agent

    stages {
        stage('Build on Linux') {
            agent { label 'linux' }
            steps { sh 'make build' }
        }

        stage('Build on Windows') {
            agent { label 'windows' }
            steps { bat 'msbuild.exe' }
        }
    }
}
```

---

## 🏋️ Exercises

### Exercise 1: Your First Pipeline

1. Fork this repo or create your own with a Jenkinsfile
2. Set up Jenkins (use Killercoda if needed)
3. Create a Pipeline job pointing to your repo
4. Run it and observe the stages

### Exercise 2: Add Parallel Stages

Modify your Jenkinsfile to run tests in parallel:

```groovy
stage('Test') {
    parallel {
        stage('Unit') {
            steps { sh 'echo "Unit tests"' }
        }
        stage('Integration') {
            steps { sh 'echo "Integration tests"' }
        }
    }
}
```

### Exercise 3: Use Environment Variables

Add environment variables and use them:

```groovy
environment {
    GREETING = 'Hello from Jenkins!'
}
stages {
    stage('Demo') {
        steps {
            sh 'echo $GREETING'
        }
    }
}
```

---

## Troubleshooting Common Issues

| Issue                      | Solution                                    |
| -------------------------- | ------------------------------------------- |
| Pipeline fails immediately | Check Console Output for Java/Groovy errors |
| "Agent not available"      | Check agent connection, labels              |
| "Permission denied"        | Check file permissions, credentials         |
| "Out of memory"            | Increase executor memory in Jenkins config  |
| Slow builds                | Use parallel stages, check agent resources  |

---

## Next Steps

Jenkins is powerful but can be complex. Modern alternatives often simplify CI:

👉 [GitHub Actions](./03-github-actions.md) - Cloud-native, simpler syntax  
👉 [GitLab CI](./04-gitlab-ci.md) - Integrated with GitLab

---

## 📚 Resources

- [Jenkins Documentation](https://www.jenkins.io/doc/)
- [Jenkins Pipeline Syntax](https://www.jenkins.io/doc/book/pipeline/syntax/)
- [Jenkinsfile Examples](https://github.com/jenkinsci/pipeline-examples)
- [Killercoda Jenkins Labs](https://killercoda.com/jenkins)
- [CloudBees Jenkins Certification](https://www.cloudbees.com/jenkins/certification)
