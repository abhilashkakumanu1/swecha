# Environment Setup Guide

Complete setup instructions for all tools used in this DevOps course.

---

## 📁 Table of Contents

- [Quick Start (Killercoda)](#quick-start-killercoda)
- [macOS Setup](#macos-setup)
- [Ubuntu/Linux Setup](#ubuntulinux-setup)
- [Windows Setup](#windows-setup)
- [Tool-Specific Setup](#tool-specific-setup)

---

## Quick Start (Killercoda)

> 🎯 **Recommended for Students!**
> No installation required - just use the browser!

### Available Playgrounds

| Tool           | URL                                                    | What You Get       |
| -------------- | ------------------------------------------------------ | ------------------ |
| **Ubuntu**     | https://killercoda.com/playgrounds/scenario/ubuntu     | Full Ubuntu VM     |
| **Kubernetes** | https://killercoda.com/playgrounds/scenario/kubernetes | 2-node K8s cluster |
| **Docker**     | https://labs.play-with-docker.com/                     | Docker environment |

### How to Use

1. Go to the playground URL
2. Click "Start"
3. Wait for environment to load (~30 seconds)
4. Start using the terminal!

### Session Limits

- 1 hour per session
- Can restart anytime
- Work is not saved (copy important code!)

---

## macOS Setup

### Prerequisites

```bash
# Install Homebrew (if not installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Verify
brew --version
```

### Terminal Setup

```bash
# Install iTerm2 (recommended)
brew install --cask iterm2

# Install Oh My Zsh
sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"

# Install useful plugins
git clone https://github.com/zsh-users/zsh-autosuggestions ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/zsh-autosuggestions
git clone https://github.com/zsh-users/zsh-syntax-highlighting ${ZSH_CUSTOM:-~/.oh-my-zsh/custom}/plugins/zsh-syntax-highlighting

# Edit ~/.zshrc and add plugins
# plugins=(git docker kubectl zsh-autosuggestions zsh-syntax-highlighting)
```

### Git

```bash
# Install/Update Git
brew install git

# Configure
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
git config --global init.defaultBranch main

# Verify
git --version
```

### Docker

```bash
# Install Docker Desktop
brew install --cask docker

# Start Docker Desktop from Applications
# Wait for it to initialize

# Verify
docker --version
docker compose version

# Test
docker run hello-world
```

### Node.js

```bash
# Install Node.js
brew install node

# Or use nvm (recommended for multiple versions)
brew install nvm
mkdir ~/.nvm
echo 'export NVM_DIR="$HOME/.nvm"' >> ~/.zshrc
echo '[ -s "/opt/homebrew/opt/nvm/nvm.sh" ] && \. "/opt/homebrew/opt/nvm/nvm.sh"' >> ~/.zshrc
source ~/.zshrc
nvm install 20
nvm use 20

# Verify
node --version
npm --version
```

### Python

```bash
# Install Python
brew install python

# Verify
python3 --version
pip3 --version

# Install virtual environment
pip3 install virtualenv
```

### Ansible

```bash
# Install Ansible
brew install ansible

# Verify
ansible --version

# Install additional tools
pip3 install ansible-lint
```

### Kubernetes Tools

```bash
# Install kubectl
brew install kubectl

# Install Minikube (local K8s cluster)
brew install minikube

# Start Minikube
minikube start

# Verify
kubectl cluster-info
kubectl get nodes

# Install k9s (TUI for K8s)
brew install k9s

# Install Helm
brew install helm
```

### Useful CLI Tools

```bash
# Better commands
brew install bat           # Better cat
brew install eza           # Better ls
brew install ripgrep       # Better grep
brew install fd            # Better find
brew install fzf           # Fuzzy finder
brew install jq            # JSON processor
brew install yq            # YAML processor
brew install tldr          # Simple man pages
brew install htop          # Process viewer
brew install watch         # Run commands periodically
```

---

## Ubuntu/Linux Setup

### Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### Essential Tools

```bash
sudo apt install -y \
    git \
    curl \
    wget \
    vim \
    htop \
    tree \
    jq \
    unzip \
    ca-certificates \
    gnupg \
    lsb-release
```

### Oh My Zsh

```bash
# Install Zsh
sudo apt install -y zsh

# Install Oh My Zsh
sh -c "$(curl -fsSL https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"

# Set Zsh as default shell
chsh -s $(which zsh)
```

### Git

```bash
sudo apt install -y git

git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
git config --global init.defaultBranch main

git --version
```

### Docker

```bash
# Remove old versions
sudo apt remove docker docker-engine docker.io containerd runc 2>/dev/null

# Add Docker repository
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list

# Install Docker
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Add user to docker group (no sudo needed)
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker --version
docker compose version
docker run hello-world
```

### Node.js

```bash
# Using NodeSource
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node --version
npm --version
```

### Python

```bash
sudo apt install -y python3 python3-pip python3-venv

python3 --version
pip3 --version
```

### Ansible

```bash
# Install via pip
pip3 install ansible

# Or via apt
sudo apt install -y ansible

# Verify
ansible --version
```

### Kubernetes Tools

```bash
# kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install kubectl /usr/local/bin/kubectl
kubectl version --client

# Minikube
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube

# kind (Kubernetes in Docker)
curl -Lo ./kind https://kind.sigs.k8s.io/dl/latest/kind-linux-amd64
chmod +x ./kind
sudo mv ./kind /usr/local/bin/kind

# Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
```

---

## Windows Setup

### Prerequisites

1. **Windows 10/11** with WSL2 enabled
2. **Windows Terminal** from Microsoft Store

### Enable WSL2

```powershell
# Run in PowerShell as Administrator
wsl --install

# Restart computer, then:
wsl --set-default-version 2

# Install Ubuntu
wsl --install -d Ubuntu
```

### Docker Desktop

1. Download from https://docker.com/products/docker-desktop
2. Install and enable "WSL 2 based engine"
3. Open Docker Desktop and complete setup

### VS Code

1. Install VS Code from https://code.visualstudio.com/
2. Install "Remote - WSL" extension
3. Open WSL terminal: `code .`

### Inside WSL Ubuntu

Follow the [Ubuntu/Linux Setup](#ubuntulinux-setup) instructions above.

---

## Tool-Specific Setup

### Jenkins (Local)

```bash
# Using Docker
docker run -d -p 8080:8080 -p 50000:50000 \
  -v jenkins_home:/var/jenkins_home \
  --name jenkins \
  jenkins/jenkins:lts

# Get initial password
docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword

# Open http://localhost:8080
```

### GitLab Runner (Local)

```bash
# Using Docker
docker run -d --name gitlab-runner --restart always \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v gitlab-runner-config:/etc/gitlab-runner \
  gitlab/gitlab-runner:latest
```

### Selenium Grid (Local)

```bash
# Create docker-compose.yml
cat > selenium-compose.yml << 'EOF'
version: "3"
services:
  hub:
    image: selenium/hub:4.16
    ports:
      - "4442:4442"
      - "4443:4443"
      - "4444:4444"

  chrome:
    image: selenium/node-chrome:4.16
    shm_size: 2gb
    depends_on:
      - hub
    environment:
      - SE_EVENT_BUS_HOST=hub
      - SE_EVENT_BUS_PUBLISH_PORT=4442
      - SE_EVENT_BUS_SUBSCRIBE_PORT=4443

  firefox:
    image: selenium/node-firefox:4.16
    shm_size: 2gb
    depends_on:
      - hub
    environment:
      - SE_EVENT_BUS_HOST=hub
      - SE_EVENT_BUS_PUBLISH_PORT=4442
      - SE_EVENT_BUS_SUBSCRIBE_PORT=4443
EOF

docker compose -f selenium-compose.yml up -d

# Open http://localhost:4444
```

---

## Verification Checklist

Run these commands to verify your setup:

```bash
echo "=== Git ===" && git --version
echo "=== Docker ===" && docker --version
echo "=== Docker Compose ===" && docker compose version
echo "=== Node.js ===" && node --version
echo "=== npm ===" && npm --version
echo "=== Python ===" && python3 --version
echo "=== Ansible ===" && ansible --version
echo "=== kubectl ===" && kubectl version --client
echo "=== All checks complete! ==="
```

Expected output shows version numbers for each tool.

---

## Troubleshooting

### Docker Permission Denied

```bash
# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Or logout and login again
```

### kubectl Context Issues

```bash
# List contexts
kubectl config get-contexts

# Switch context
kubectl config use-context minikube
```

### Minikube Won't Start

```bash
# Delete and restart
minikube delete
minikube start --driver=docker
```

### Port Already in Use

```bash
# Find process using port
lsof -i :8080

# Kill process
kill -9 <PID>

# Or use different port
docker run -p 8081:80 nginx
```

---

## VS Code Extensions (Recommended)

- Docker
- Kubernetes
- YAML
- GitLens
- Remote - SSH
- Remote - WSL (Windows)
- Prettier
- ESLint

```bash
# Install via CLI
code --install-extension ms-azuretools.vscode-docker
code --install-extension ms-kubernetes-tools.vscode-kubernetes-tools
code --install-extension redhat.vscode-yaml
code --install-extension eamodio.gitlens
```

---

## Need Help?

- **Docker**: https://docs.docker.com/
- **Kubernetes**: https://kubernetes.io/docs/
- **Ansible**: https://docs.ansible.com/
- **GitHub Actions**: https://docs.github.com/actions
- **GitLab CI**: https://docs.gitlab.com/ee/ci/

Happy Learning! 🚀
