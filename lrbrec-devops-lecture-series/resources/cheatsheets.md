# DevOps Cheatsheets

Quick reference for all tools covered in this course.

---

## 📁 Table of Contents

- [Terminal Commands](#terminal-commands)
- [Git Commands](#git-commands)
- [Docker Commands](#docker-commands)
- [Docker Compose](#docker-compose)
- [Jenkins](#jenkins)
- [GitHub Actions](#github-actions)
- [GitLab CI](#gitlab-ci)
- [Ansible](#ansible)
- [Kubernetes](#kubernetes)

---

## Terminal Commands

### Navigation

```bash
pwd                    # Print working directory
cd /path               # Change directory
cd ..                  # Go up one level
cd ~                   # Go to home
cd -                   # Go to previous directory
ls                     # List files
ls -la                 # List all with details
tree                   # Directory tree
```

### File Operations

```bash
cat file               # View file
less file              # Page through file
head -n 20 file        # First 20 lines
tail -n 20 file        # Last 20 lines
tail -f file           # Follow file changes

cp source dest         # Copy
mv source dest         # Move/rename
rm file                # Remove file
rm -rf dir             # Remove directory

mkdir dir              # Create directory
mkdir -p a/b/c         # Create nested dirs
touch file             # Create empty file
```

### Search

```bash
find . -name "*.js"                    # Find by name
find . -type f -mtime -7               # Files modified in 7 days
grep "pattern" file                    # Search in file
grep -r "pattern" .                    # Recursive search
grep -rn "pattern" .                   # With line numbers
```

### Process Management

```bash
ps aux                 # All processes
top / htop             # Process monitor
kill PID               # Kill process
kill -9 PID            # Force kill
jobs                   # Background jobs
bg / fg                # Background/Foreground
nohup command &        # Run in background
```

### Permissions

```bash
chmod 755 file         # rwxr-xr-x
chmod +x file          # Add execute
chown user:group file  # Change owner
```

---

## Git Commands

### Setup

```bash
git config --global user.name "Name"
git config --global user.email "email@example.com"
```

### Basics

```bash
git init               # Initialize repo
git clone URL          # Clone repo
git status             # Check status
git add .              # Stage all
git add file           # Stage file
git commit -m "msg"    # Commit
git push               # Push to remote
git pull               # Pull from remote
```

### Branches

```bash
git branch             # List branches
git branch name        # Create branch
git checkout name      # Switch branch
git checkout -b name   # Create and switch
git merge branch       # Merge branch
git branch -d name     # Delete branch
```

### History

```bash
git log                # Commit history
git log --oneline      # Compact history
git diff               # Show changes
git blame file         # Who changed what
```

### Undo

```bash
git checkout -- file   # Discard changes
git reset HEAD file    # Unstage
git reset --soft HEAD^ # Undo last commit (keep changes)
git reset --hard HEAD^ # Undo last commit (discard)
git revert SHA         # Create undo commit
```

---

## Docker Commands

### Images

```bash
docker images                     # List images
docker pull image:tag             # Pull image
docker build -t name .            # Build image
docker build -t name -f Dockerfile.prod .
docker push image:tag             # Push to registry
docker rmi image                  # Remove image
docker image prune                # Remove unused
```

### Containers

```bash
docker ps                         # Running containers
docker ps -a                      # All containers
docker run image                  # Run container
docker run -d image               # Detached mode
docker run -it image bash         # Interactive
docker run -p 8080:80 image       # Port mapping
docker run -v /host:/container    # Volume mount
docker run --name myapp image     # Named container
docker run -e KEY=value image     # Environment var
docker run --rm image             # Remove after exit

docker exec -it container bash    # Execute in container
docker logs container             # View logs
docker logs -f container          # Follow logs

docker stop container             # Stop container
docker start container            # Start container
docker restart container          # Restart
docker rm container               # Remove container
docker rm -f container            # Force remove
```

### Cleanup

```bash
docker system prune               # Remove unused data
docker system prune -a            # Remove all unused
docker volume prune               # Remove unused volumes
docker network prune              # Remove unused networks
```

### Dockerfile

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
USER node
CMD ["node", "server.js"]
```

---

## Docker Compose

### Commands

```bash
docker compose up                 # Start services
docker compose up -d              # Detached
docker compose up --build         # Rebuild images
docker compose down               # Stop and remove
docker compose down -v            # Also remove volumes
docker compose ps                 # List services
docker compose logs               # View logs
docker compose logs -f service    # Follow service logs
docker compose exec service bash  # Execute in service
docker compose restart            # Restart services
docker compose pull               # Pull images
```

### docker-compose.yml

```yaml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    depends_on:
      - db
    volumes:
      - ./src:/app/src

  db:
    image: postgres:15
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:
```

---

## Jenkins

### Jenkinsfile (Declarative)

```groovy
pipeline {
    agent any

    environment {
        NODE_ENV = 'production'
    }

    stages {
        stage('Build') {
            steps {
                sh 'npm install'
            }
        }
        stage('Test') {
            steps {
                sh 'npm test'
            }
        }
        stage('Deploy') {
            when {
                branch 'main'
            }
            steps {
                sh 'npm run deploy'
            }
        }
    }

    post {
        always {
            cleanWs()
        }
        failure {
            echo 'Build failed!'
        }
    }
}
```

---

## GitHub Actions

### Workflow File

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"

      - run: npm ci
      - run: npm test
      - run: npm run build

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4
      - run: echo "Deploying..."
```

### Common Actions

```yaml
# Checkout code
- uses: actions/checkout@v4

# Setup Node.js
- uses: actions/setup-node@v4
  with:
    node-version: "20"

# Setup Python
- uses: actions/setup-python@v5
  with:
    python-version: "3.11"

# Docker login
- uses: docker/login-action@v3
  with:
    username: ${{ secrets.DOCKER_USERNAME }}
    password: ${{ secrets.DOCKER_PASSWORD }}

# Build and push Docker
- uses: docker/build-push-action@v5
  with:
    push: true
    tags: user/app:latest
```

---

## GitLab CI

### .gitlab-ci.yml

```yaml
stages:
  - build
  - test
  - deploy

variables:
  NODE_ENV: production

build:
  stage: build
  image: node:20
  script:
    - npm ci
    - npm run build
  artifacts:
    paths:
      - dist/

test:
  stage: test
  image: node:20
  script:
    - npm ci
    - npm test
  coverage: '/Coverage: \d+.\d+%/'

deploy:
  stage: deploy
  only:
    - main
  script:
    - echo "Deploying..."
```

---

## Ansible

### Commands

```bash
# Run playbook
ansible-playbook -i inventory playbook.yml

# Check mode (dry run)
ansible-playbook playbook.yml --check

# Verbose
ansible-playbook playbook.yml -v
ansible-playbook playbook.yml -vvv

# Limit hosts
ansible-playbook playbook.yml --limit webservers

# Extra variables
ansible-playbook playbook.yml -e "env=prod"

# With vault
ansible-playbook playbook.yml --ask-vault-pass
ansible-playbook playbook.yml --vault-password-file .vault

# Ad-hoc commands
ansible all -i hosts -m ping
ansible all -i hosts -m shell -a "uptime"
ansible all -i hosts -m apt -a "name=nginx" --become
```

### Playbook Template

```yaml
---
- name: Configure servers
  hosts: webservers
  become: yes

  vars:
    app_port: 3000

  tasks:
    - name: Install packages
      apt:
        name:
          - nginx
          - git
        state: present
        update_cache: yes

    - name: Configure app
      template:
        src: app.conf.j2
        dest: /etc/app/config.conf
      notify: Restart app

    - name: Ensure service running
      service:
        name: nginx
        state: started
        enabled: yes

  handlers:
    - name: Restart app
      service:
        name: myapp
        state: restarted
```

---

## Kubernetes

### kubectl Commands

```bash
# Cluster info
kubectl cluster-info
kubectl get nodes

# Get resources
kubectl get pods
kubectl get pods -o wide
kubectl get pods -A                    # All namespaces
kubectl get deployments
kubectl get services
kubectl get all

# Describe
kubectl describe pod <name>
kubectl describe node <name>

# Create/Apply
kubectl apply -f manifest.yaml
kubectl create namespace myns

# Delete
kubectl delete -f manifest.yaml
kubectl delete pod <name>

# Logs
kubectl logs <pod>
kubectl logs -f <pod>                  # Follow
kubectl logs <pod> -c <container>      # Specific container

# Execute
kubectl exec -it <pod> -- /bin/bash
kubectl exec <pod> -- cat /etc/config

# Port forward
kubectl port-forward pod/<name> 8080:80
kubectl port-forward svc/<name> 8080:80

# Scaling
kubectl scale deployment <name> --replicas=5

# Rollout
kubectl rollout status deployment/<name>
kubectl rollout history deployment/<name>
kubectl rollout undo deployment/<name>

# Config
kubectl config get-contexts
kubectl config use-context <name>
kubectl config set-context --current --namespace=<ns>
```

### Common Manifests

```yaml
# Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
        - name: myapp
          image: myapp:latest
          ports:
            - containerPort: 80
---
# Service
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
spec:
  type: NodePort
  selector:
    app: myapp
  ports:
    - port: 80
      targetPort: 80
      nodePort: 30080
---
# ConfigMap
apiVersion: v1
kind: ConfigMap
metadata:
  name: myconfig
data:
  KEY: "value"
---
# Secret
apiVersion: v1
kind: Secret
metadata:
  name: mysecret
type: Opaque
data:
  PASSWORD: cGFzc3dvcmQ= # base64 encoded
```

---

## Quick Reference Cards

### Docker Workflow

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  Dockerfile  │───▶│    Build     │───▶│    Image     │
└──────────────┘    │ docker build │    └──────┬───────┘
                    └──────────────┘           │
                                               ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   Running    │◀───│     Run      │◀───│    Push      │
│  Container   │    │  docker run  │    │ docker push  │
└──────────────┘    └──────────────┘    └──────────────┘
```

### CI/CD Flow

```
┌─────┐   ┌───────┐   ┌───────┐   ┌────────┐   ┌────────┐
│Code │──▶│ Build │──▶│ Test  │──▶│ Deploy │──▶│  Run   │
│Push │   │       │   │       │   │        │   │        │
└─────┘   └───────┘   └───────┘   └────────┘   └────────┘
```

### K8s Resource Hierarchy

```
Cluster
  └── Namespace
       ├── Deployment
       │    └── ReplicaSet
       │         └── Pod
       │              └── Container
       ├── Service
       ├── ConfigMap
       └── Secret
```

---

## Keyboard Shortcuts

### Terminal (bash/zsh)

| Shortcut | Action                |
| -------- | --------------------- |
| `Ctrl+C` | Cancel command        |
| `Ctrl+D` | Exit shell            |
| `Ctrl+L` | Clear screen          |
| `Ctrl+R` | Search history        |
| `Ctrl+A` | Beginning of line     |
| `Ctrl+E` | End of line           |
| `Ctrl+U` | Clear line            |
| `Ctrl+W` | Delete word           |
| `↑/↓`    | Previous/next command |
| `Tab`    | Auto-complete         |

### Vim

| Shortcut | Action              |
| -------- | ------------------- |
| `i`      | Insert mode         |
| `Esc`    | Normal mode         |
| `:w`     | Save                |
| `:q`     | Quit                |
| `:wq`    | Save and quit       |
| `:q!`    | Quit without saving |
| `dd`     | Delete line         |
| `yy`     | Copy line           |
| `p`      | Paste               |
| `/text`  | Search              |
| `n`      | Next match          |
