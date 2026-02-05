# Unit 3: CI Hands-On Labs

> 🎯 **Goal**: Apply what you've learned with real CI pipelines

---

## Lab Setup Options

### Option 1: Killercoda (Recommended) ⭐

No installation needed! Browser-based environments:

- **Jenkins**: https://killercoda.com/jenkins
- **Docker + Git**: https://killercoda.com/playgrounds/scenario/docker

### Option 2: Local Setup

**Prerequisites:**

- Git installed
- Docker Desktop running
- GitHub/GitLab account
- Text editor (VS Code recommended)

---

## Lab 1: First Jenkins Pipeline

### 🎯 Objective

Create a multi-stage Jenkins pipeline from scratch.

### Setup (Killercoda)

1. Go to: https://killercoda.com/jenkins/scenario/jenkins-run
2. Wait for Jenkins to start
3. Access Jenkins UI (follow instructions)

### Steps

#### Step 1: Create a Sample Repository

```bash
mkdir ~/ci-demo && cd ~/ci-demo
git init

# Create a simple app
cat > app.py << 'EOF'
def greet(name):
    return f"Hello, {name}!"

def add(a, b):
    return a + b

if __name__ == "__main__":
    print(greet("DevOps Engineer"))
EOF

# Create tests
cat > test_app.py << 'EOF'
import app

def test_greet():
    assert app.greet("World") == "Hello, World!"

def test_add():
    assert app.add(2, 3) == 5
    assert app.add(-1, 1) == 0
EOF

# Create Jenkinsfile
cat > Jenkinsfile << 'EOF'
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo '📥 Checking out code...'
                checkout scm
            }
        }

        stage('Setup') {
            steps {
                echo '🔧 Setting up environment...'
                sh 'python3 --version'
                sh 'pip3 install pytest --quiet'
            }
        }

        stage('Test') {
            steps {
                echo '🧪 Running tests...'
                sh 'python3 -m pytest test_app.py -v'
            }
        }

        stage('Build') {
            steps {
                echo '🏗️ Building application...'
                sh 'python3 -m py_compile app.py'
                echo '✅ Build successful!'
            }
        }
    }

    post {
        success {
            echo '🎉 Pipeline completed successfully!'
        }
        failure {
            echo '❌ Pipeline failed!'
        }
        always {
            echo '🧹 Cleaning up...'
        }
    }
}
EOF

git add .
git commit -m "Initial commit with Jenkinsfile"
```

#### Step 2: Create Pipeline Job in Jenkins

1. Click **New Item**
2. Enter name: `ci-demo-pipeline`
3. Select **Pipeline** → OK
4. In Pipeline section:
   - Definition: **Pipeline script from SCM**
   - SCM: **Git**
   - Repository URL: `/root/ci-demo` (or your repo URL)
5. **Save**

#### Step 3: Run and Observe

1. Click **Build Now**
2. Watch the build progress in **Stage View**
3. Click on build number → **Console Output**
4. Review each stage's output

### 🏋️ Challenge

Add a new stage that:

1. Runs a code linting check
2. Archives the test results
3. Runs stages in parallel

---

## Lab 2: GitHub Actions Workflow

### 🎯 Objective

Create a complete CI workflow for a Node.js application.

### Setup

1. Create a new GitHub repository: `github-actions-lab`
2. Clone to local machine

### Steps

#### Step 1: Create Sample Application

```bash
mkdir github-actions-lab && cd github-actions-lab
npm init -y

# Install dependencies
npm install express
npm install --save-dev jest supertest

# Create app
cat > index.js << 'EOF'
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.json({ message: 'Hello, GitHub Actions!' });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.get('/add/:a/:b', (req, res) => {
  const a = parseInt(req.params.a);
  const b = parseInt(req.params.b);
  res.json({ result: a + b });
});

module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}
EOF

# Create tests
cat > index.test.js << 'EOF'
const request = require('supertest');
const app = require('./index');

describe('API Tests', () => {
  test('GET / returns hello message', async () => {
    const response = await request(app).get('/');
    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Hello, GitHub Actions!');
  });

  test('GET /health returns healthy status', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('healthy');
  });

  test('GET /add/2/3 returns 5', async () => {
    const response = await request(app).get('/add/2/3');
    expect(response.status).toBe(200);
    expect(response.body.result).toBe(5);
  });
});
EOF
```

#### Step 2: Update package.json

```json
{
  "name": "github-actions-lab",
  "version": "1.0.0",
  "scripts": {
    "start": "node index.js",
    "test": "jest --coverage"
  },
  "dependencies": {
    "express": "^4.18.2"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "supertest": "^6.3.3"
  }
}
```

#### Step 3: Create GitHub Actions Workflow

```bash
mkdir -p .github/workflows

cat > .github/workflows/ci.yml << 'EOF'
name: CI Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  # ============ LINT ============
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Check for syntax errors
        run: node --check index.js

  # ============ TEST ============
  test:
    runs-on: ubuntu-latest
    needs: lint

    strategy:
      matrix:
        node-version: [18, 20, 22]

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Upload coverage
        uses: actions/upload-artifact@v4
        with:
          name: coverage-node-${{ matrix.node-version }}
          path: coverage/

  # ============ BUILD ============
  build:
    runs-on: ubuntu-latest
    needs: test

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Create build info
        run: |
          echo "Build Time: $(date)" > build-info.txt
          echo "Commit: ${{ github.sha }}" >> build-info.txt
          echo "Branch: ${{ github.ref_name }}" >> build-info.txt

      - name: Upload build artifacts
        uses: actions/upload-artifact@v4
        with:
          name: build-artifacts
          path: |
            index.js
            package.json
            build-info.txt
EOF
```

#### Step 4: Push and Observe

```bash
git add .
git commit -m "Add GitHub Actions CI workflow"
git push origin main
```

Then go to GitHub → Actions tab to watch the pipeline run!

### 🏋️ Challenge

1. Add a job that runs only on main branch
2. Add Slack/Discord notification on failure
3. Add a scheduled run every day at midnight

---

## Lab 3: GitLab CI Pipeline

### 🎯 Objective

Create a comprehensive GitLab CI pipeline with Docker support.

### Setup

1. Create a new GitLab project: `gitlab-ci-lab`
2. Clone locally

### Steps

#### Step 1: Create Application

Use the same Node.js app from Lab 2, or create a Python app:

```bash
mkdir gitlab-ci-lab && cd gitlab-ci-lab

# Create a Python Flask app
cat > app.py << 'EOF'
from flask import Flask, jsonify

app = Flask(__name__)

@app.route('/')
def home():
    return jsonify({"message": "Hello, GitLab CI!"})

@app.route('/health')
def health():
    return jsonify({"status": "healthy"})

@app.route('/add/<int:a>/<int:b>')
def add(a, b):
    return jsonify({"result": a + b})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
EOF

# Create tests
cat > test_app.py << 'EOF'
import pytest
from app import app

@pytest.fixture
def client():
    app.config['TESTING'] = True
    with app.test_client() as client:
        yield client

def test_home(client):
    response = client.get('/')
    assert response.status_code == 200
    assert response.json['message'] == 'Hello, GitLab CI!'

def test_health(client):
    response = client.get('/health')
    assert response.status_code == 200
    assert response.json['status'] == 'healthy'

def test_add(client):
    response = client.get('/add/2/3')
    assert response.status_code == 200
    assert response.json['result'] == 5
EOF

# Requirements
cat > requirements.txt << 'EOF'
flask==3.0.0
pytest==7.4.3
EOF

# Dockerfile
cat > Dockerfile << 'EOF'
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 5000

CMD ["python", "app.py"]
EOF
```

#### Step 2: Create GitLab CI Pipeline

```yaml
# .gitlab-ci.yml

stages:
  - lint
  - test
  - build
  - deploy

variables:
  PIP_CACHE_DIR: "$CI_PROJECT_DIR/.pip-cache"

# Cache pip packages
cache:
  paths:
    - .pip-cache/
    - .pytest_cache/

# ============ LINT ============
lint:
  stage: lint
  image: python:3.11-slim
  before_script:
    - pip install flake8 black
  script:
    - echo "🔍 Checking code style..."
    - python -m py_compile app.py
    - echo "✅ Lint passed!"
  allow_failure: true

# ============ TEST ============
test:
  stage: test
  image: python:3.11-slim
  before_script:
    - pip install -r requirements.txt
  script:
    - echo "🧪 Running tests..."
    - pytest test_app.py -v --tb=short
  coverage: '/TOTAL.*\s+(\d+%)/'
  artifacts:
    reports:
      junit: junit.xml
    when: always

# Test with different Python versions
.test-matrix:
  stage: test
  parallel:
    matrix:
      - PYTHON_VERSION: ["3.9", "3.10", "3.11"]
  image: python:${PYTHON_VERSION}-slim
  before_script:
    - pip install -r requirements.txt
  script:
    - pytest test_app.py -v

# ============ BUILD ============
build-docker:
  stage: build
  image: docker:24
  services:
    - docker:24-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
    IMAGE_TAG: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA
  before_script:
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
  script:
    - echo "🐳 Building Docker image..."
    - docker build -t $IMAGE_TAG .
    - docker tag $IMAGE_TAG $CI_REGISTRY_IMAGE:latest
    - echo "📤 Pushing to registry..."
    - docker push $IMAGE_TAG
    - docker push $CI_REGISTRY_IMAGE:latest
  rules:
    - if: $CI_COMMIT_BRANCH == "main"

# ============ DEPLOY ============
deploy-staging:
  stage: deploy
  image: alpine
  script:
    - echo "🚀 Deploying to staging..."
    - echo "Image: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"
    - echo "✅ Deployed successfully!"
  environment:
    name: staging
    url: https://staging.example.com
  rules:
    - if: $CI_COMMIT_BRANCH == "develop"

deploy-production:
  stage: deploy
  image: alpine
  script:
    - echo "🚀 Deploying to production..."
    - echo "Image: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"
  environment:
    name: production
    url: https://example.com
  when: manual
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
```

#### Step 3: Push and Observe

```bash
git add .
git commit -m "Add GitLab CI pipeline"
git push origin main
```

Go to GitLab → Build → Pipelines to watch!

### 🏋️ Challenge

1. Add security scanning with `trivy`
2. Add deployment to a real server (or Render/Railway)
3. Add merge request comment with test results

---

## Lab 4: Compare CI Tools

### 🎯 Objective

Implement the same pipeline in all three tools and compare.

### The Pipeline Requirements

Create a pipeline that:

1. Checks out code
2. Installs dependencies
3. Runs linting
4. Runs unit tests
5. Runs integration tests (parallel with unit tests)
6. Builds the application
7. Publishes artifacts
8. Deploys (manual trigger for production)

### Your Task

Create the same pipeline in:

- [ ] Jenkins (Jenkinsfile)
- [ ] GitHub Actions (.github/workflows/ci.yml)
- [ ] GitLab CI (.gitlab-ci.yml)

### Comparison Notes

| Aspect             | Jenkins          | GitHub Actions     | GitLab CI          |
| ------------------ | ---------------- | ------------------ | ------------------ |
| Ease of setup      | ⭐⭐             | ⭐⭐⭐⭐⭐         | ⭐⭐⭐⭐           |
| Flexibility        | ⭐⭐⭐⭐⭐       | ⭐⭐⭐⭐           | ⭐⭐⭐⭐           |
| Learning curve     | ⭐⭐             | ⭐⭐⭐⭐           | ⭐⭐⭐⭐           |
| Plugin ecosystem   | ⭐⭐⭐⭐⭐       | ⭐⭐⭐⭐           | ⭐⭐⭐             |
| Self-hosted option | ⭐⭐⭐⭐⭐       | ⭐⭐⭐             | ⭐⭐⭐⭐⭐         |
| Cost (cloud)       | Free (self-host) | Free tier generous | Free tier generous |

---

## Lab 5: Real-World CI Project

### 🎯 Objective

Fork an open-source project and add/improve CI.

### Steps

1. **Find a project** without good CI:
   - Search GitHub for repos without `.github/workflows`
   - Or improve an existing workflow

2. **Analyze the project**:
   - What language/framework?
   - What tests exist?
   - What does the build process look like?

3. **Create CI pipeline**:
   - Add appropriate workflow
   - Run tests
   - Add build step
   - Add linting

4. **Submit a PR**:
   - Open a PR with your CI addition
   - Explain what you added and why

### Example Projects to Improve

- Your own side projects
- Class projects from other courses
- Friend's projects (ask permission!)

---

## ✅ Completion Checklist

After completing these labs, you should be able to:

- [ ] Write a Jenkinsfile from scratch
- [ ] Create GitHub Actions workflows
- [ ] Configure GitLab CI pipelines
- [ ] Use environment variables and secrets
- [ ] Create multi-stage pipelines
- [ ] Run jobs in parallel
- [ ] Use artifacts and caching
- [ ] Debug failing pipelines
- [ ] Compare and choose the right CI tool for a project

---

## 📚 Additional Resources

### Practice Platforms

- [Killercoda](https://killercoda.com/) - Free browser-based labs
- [GitHub Skills](https://skills.github.com/) - Learn GitHub Actions interactively
- [GitLab Learn](https://about.gitlab.com/learn/) - GitLab tutorials

### Sample Projects

- [GitHub Actions Starter Workflows](https://github.com/actions/starter-workflows)
- [GitLab CI/CD Examples](https://docs.gitlab.com/ee/ci/examples/)
- [Jenkins Pipeline Examples](https://github.com/jenkinsci/pipeline-examples)

---

## Next Unit

Great work on CI! Now let's move to Continuous Delivery:

👉 [Unit 4: Continuous Delivery](../unit-4-cd/01-intro-to-cd.md)
