# Docker Fundamentals

> 🎯 **Learning Objectives**:
>
> - Understand containers vs VMs
> - Install and use Docker CLI
> - Build Docker images with Dockerfile
> - Manage containers and images
> - Push/pull from Docker Hub and other registries

---

## What is Docker?

Docker is a platform for **building, shipping, and running applications in containers**.

### Containers vs Virtual Machines

```
Virtual Machines                      Containers
┌─────────────────────────────────┐  ┌─────────────────────────────────┐
│ ┌─────────┐ ┌─────────┐         │  │ ┌─────────┐ ┌─────────┐         │
│ │  App 1  │ │  App 2  │         │  │ │  App 1  │ │  App 2  │         │
│ ├─────────┤ ├─────────┤         │  │ ├─────────┤ ├─────────┤         │
│ │ Guest OS│ │ Guest OS│ (heavy) │  │ │  Libs   │ │  Libs   │ (light) │
│ └─────────┘ └─────────┘         │  │ └─────────┴─┴─────────┘         │
│ ┌───────────────────────────────┤  │ ┌───────────────────────────────┤
│ │         Hypervisor            │  │ │        Docker Engine          │
│ └───────────────────────────────┤  │ └───────────────────────────────┤
│ ┌───────────────────────────────┤  │ ┌───────────────────────────────┤
│ │           Host OS             │  │ │           Host OS             │
│ └───────────────────────────────┤  │ └───────────────────────────────┤
│ ┌───────────────────────────────┤  │ ┌───────────────────────────────┤
│ │         Infrastructure        │  │ │         Infrastructure        │
│ └───────────────────────────────┘  │ └───────────────────────────────┘
└─────────────────────────────────┘  └─────────────────────────────────┘

Each VM has its own OS                 Containers share the host kernel
(GBs, minutes to start)                (MBs, seconds to start)
```

### Why Containers?

| Benefit         | Description                           |
| --------------- | ------------------------------------- |
| **Consistency** | Same environment everywhere           |
| **Isolation**   | Apps don't interfere with each other  |
| **Portability** | Run anywhere Docker runs              |
| **Efficiency**  | Less overhead than VMs                |
| **Speed**       | Start in seconds, not minutes         |
| **Scalability** | Spin up hundreds of containers easily |

---

## Docker Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Docker Client                                  │
│                    (docker build, run, push, pull)                      │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │ REST API
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           Docker Daemon (dockerd)                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         │
│  │    Images       │  │   Containers    │  │    Networks     │         │
│  │                 │  │                 │  │                 │         │
│  │ nginx:latest    │  │ my-container    │  │ bridge          │         │
│  │ node:20         │  │ web-server      │  │ host            │         │
│  │ myapp:v1        │  │ database        │  │ custom-net      │         │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘         │
└─────────────────────────────────────────────────────────────────────────┘
                                   │
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          Docker Registry                                 │
│                   (Docker Hub, ghcr.io, private)                        │
└─────────────────────────────────────────────────────────────────────────┘
```

### Key Concepts

| Concept        | Description                           |
| -------------- | ------------------------------------- |
| **Image**      | Blueprint/template (read-only)        |
| **Container**  | Running instance of an image          |
| **Dockerfile** | Recipe to build an image              |
| **Registry**   | Storage for images (Docker Hub, etc.) |
| **Volume**     | Persistent data storage               |
| **Network**    | Communication between containers      |

---

## 🔧 Installing Docker

### macOS

```bash
# Using Homebrew
brew install --cask docker

# Or download Docker Desktop from:
# https://www.docker.com/products/docker-desktop/

# Start Docker Desktop app, then verify:
docker --version
docker run hello-world
```

### Ubuntu/Debian

```bash
# Remove old versions
sudo apt remove docker docker-engine docker.io containerd runc

# Install using convenience script
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Add your user to docker group (avoid using sudo)
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker --version
docker run hello-world
```

### Windows

1. Enable WSL2
2. Download Docker Desktop from docker.com
3. Install and restart

### Killercoda (No Install!)

Go to: https://killercoda.com/playgrounds/scenario/docker

---

## Docker CLI Basics

### Running Containers

```bash
# Run a container
docker run nginx

# Run in detached mode (background)
docker run -d nginx

# Run with a name
docker run -d --name my-nginx nginx

# Run with port mapping
docker run -d -p 8080:80 nginx
# Access at http://localhost:8080

# Run with environment variables
docker run -d -e MY_VAR=value nginx

# Run interactively
docker run -it ubuntu bash
# -i = interactive, -t = TTY (terminal)

# Run and remove when done
docker run --rm nginx echo "Hello"
```

### Managing Containers

```bash
# List running containers
docker ps

# List all containers (including stopped)
docker ps -a

# Stop a container
docker stop my-nginx

# Start a stopped container
docker start my-nginx

# Restart a container
docker restart my-nginx

# Remove a container
docker rm my-nginx

# Force remove running container
docker rm -f my-nginx

# Remove all stopped containers
docker container prune
```

### Container Logs & Exec

```bash
# View logs
docker logs my-nginx

# Follow logs (like tail -f)
docker logs -f my-nginx

# Last 100 lines
docker logs --tail 100 my-nginx

# Execute command in running container
docker exec my-nginx ls /etc/nginx

# Get a shell inside container
docker exec -it my-nginx bash
# or for Alpine images:
docker exec -it my-nginx sh
```

### Managing Images

```bash
# List images
docker images

# Pull an image
docker pull nginx:latest
docker pull node:20-alpine

# Remove an image
docker rmi nginx:latest

# Remove unused images
docker image prune

# Image details
docker inspect nginx:latest
```

---

## Dockerfile - Building Images

A Dockerfile is a text file with instructions to build an image.

### Basic Dockerfile

```dockerfile
# Base image
FROM node:20-alpine

# Working directory inside container
WORKDIR /app

# Copy package files first (for better caching)
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy rest of application
COPY . .

# Expose port (documentation)
EXPOSE 3000

# Default command to run
CMD ["node", "index.js"]
```

### Dockerfile Instructions

| Instruction  | Purpose                                        |
| ------------ | ---------------------------------------------- |
| `FROM`       | Base image to start from                       |
| `WORKDIR`    | Set working directory                          |
| `COPY`       | Copy files from host to image                  |
| `ADD`        | Like COPY but can extract archives, fetch URLs |
| `RUN`        | Execute command during build                   |
| `ENV`        | Set environment variable                       |
| `EXPOSE`     | Document which port to expose                  |
| `CMD`        | Default command when container starts          |
| `ENTRYPOINT` | Configure container to run as executable       |
| `ARG`        | Build-time variable                            |
| `VOLUME`     | Create mount point                             |
| `USER`       | Set user to run as                             |

### Building Images

```bash
# Build from Dockerfile in current directory
docker build -t myapp:v1 .

# Build with different Dockerfile
docker build -f Dockerfile.prod -t myapp:prod .

# Build with build arguments
docker build --build-arg VERSION=1.0 -t myapp:v1 .

# Build without cache
docker build --no-cache -t myapp:v1 .
```

---

## 🔧 Demo: Build a Node.js App

### Step 1: Create Application

```bash
mkdir docker-demo && cd docker-demo

# Create package.json
cat > package.json << 'EOF'
{
  "name": "docker-demo",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "dependencies": {
    "express": "^4.18.2"
  }
}
EOF

# Create app
cat > index.js << 'EOF'
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.json({
    message: 'Hello from Docker!',
    hostname: require('os').hostname()
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
EOF
```

### Step 2: Create Dockerfile

```dockerfile
# Dockerfile
FROM node:20-alpine

# Create app directory
WORKDIR /app

# Install dependencies first (caching!)
COPY package*.json ./
RUN npm ci --only=production

# Copy app source
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

USER nodejs

EXPOSE 3000

CMD ["node", "index.js"]
```

### Step 3: Build and Run

```bash
# Build the image
docker build -t docker-demo:v1 .

# Run the container
docker run -d -p 3000:3000 --name demo docker-demo:v1

# Test it
curl http://localhost:3000

# View logs
docker logs demo

# Clean up
docker rm -f demo
```

---

## Best Practices for Dockerfiles

### 1. Use Official Base Images

```dockerfile
# Good
FROM node:20-alpine
FROM python:3.11-slim

# Avoid
FROM ubuntu  # Then installing node manually
```

### 2. Use Specific Tags

```dockerfile
# Good - reproducible
FROM node:20.10.0-alpine3.18

# Okay - minor updates allowed
FROM node:20-alpine

# Bad - unpredictable
FROM node:latest
```

### 3. Minimize Layers

```dockerfile
# Bad - many layers
RUN apt-get update
RUN apt-get install -y curl
RUN apt-get install -y git
RUN apt-get clean

# Good - one layer
RUN apt-get update && \
    apt-get install -y curl git && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*
```

### 4. Use .dockerignore

```bash
# .dockerignore
node_modules
npm-debug.log
Dockerfile*
.git
.gitignore
README.md
.env
coverage
.nyc_output
```

### 5. Order Instructions for Caching

```dockerfile
# Dependencies change less frequently
COPY package*.json ./
RUN npm ci

# Source changes frequently
COPY . .
```

### 6. Don't Run as Root

```dockerfile
# Create and use non-root user
RUN useradd -m appuser
USER appuser
```

### 7. Use Multi-Stage Builds

```dockerfile
# Build stage
FROM node:20 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
CMD ["node", "dist/index.js"]
```

---

## Working with Registries

### Docker Hub

```bash
# Login
docker login

# Tag for Docker Hub
docker tag myapp:v1 username/myapp:v1

# Push
docker push username/myapp:v1

# Pull
docker pull username/myapp:v1
```

### GitHub Container Registry

```bash
# Login with PAT
echo $GITHUB_TOKEN | docker login ghcr.io -u USERNAME --password-stdin

# Tag for ghcr.io
docker tag myapp:v1 ghcr.io/username/myapp:v1

# Push
docker push ghcr.io/username/myapp:v1
```

### GitLab Container Registry

```bash
# Login
docker login registry.gitlab.com

# Tag
docker tag myapp:v1 registry.gitlab.com/username/project/myapp:v1

# Push
docker push registry.gitlab.com/username/project/myapp:v1
```

---

## Docker Volumes

Containers are ephemeral - volumes persist data!

```bash
# Create a volume
docker volume create mydata

# List volumes
docker volume ls

# Run with volume
docker run -d \
  -v mydata:/app/data \
  --name myapp \
  myapp:v1

# Bind mount (host directory)
docker run -d \
  -v $(pwd)/data:/app/data \
  --name myapp \
  myapp:v1

# Read-only mount
docker run -d \
  -v $(pwd)/config:/app/config:ro \
  myapp:v1

# Remove volume
docker volume rm mydata

# Remove unused volumes
docker volume prune
```

---

## Docker Networks

```bash
# List networks
docker network ls

# Create network
docker network create mynetwork

# Run container in network
docker run -d \
  --network mynetwork \
  --name web \
  nginx

# Containers in same network can communicate by name
docker run -it --network mynetwork alpine ping web

# Connect existing container to network
docker network connect mynetwork existing-container

# Remove network
docker network rm mynetwork
```

---

## 🏋️ Exercises

### Exercise 1: Run and Explore

```bash
# Run a container, explore, then clean up
docker run -it ubuntu:22.04 bash

# Inside container:
cat /etc/os-release
apt update && apt install -y cowsay
/usr/games/cowsay "Hello Docker!"
exit

# List all containers
docker ps -a

# Clean up
docker rm <container_id>
```

### Exercise 2: Build a Python App

Create and containerize a Flask app:

```python
# app.py
from flask import Flask
app = Flask(__name__)

@app.route('/')
def hello():
    return 'Hello from Python Docker!'

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
```

Write the Dockerfile yourself!

### Exercise 3: Multi-Container with Volumes

Run WordPress with MySQL using volumes:

```bash
# Create network
docker network create wp-net

# Run MySQL with volume
docker run -d \
  --name wp-db \
  --network wp-net \
  -v wp-db-data:/var/lib/mysql \
  -e MYSQL_ROOT_PASSWORD=secret \
  -e MYSQL_DATABASE=wordpress \
  mysql:8

# Run WordPress
docker run -d \
  --name wordpress \
  --network wp-net \
  -p 8080:80 \
  -e WORDPRESS_DB_HOST=wp-db \
  -e WORDPRESS_DB_PASSWORD=secret \
  wordpress

# Access at http://localhost:8080
```

---

## Quick Reference

```bash
# Images
docker images                    # List images
docker pull image:tag            # Pull image
docker build -t name:tag .      # Build image
docker push image:tag            # Push image
docker rmi image:tag             # Remove image

# Containers
docker run -d -p 8080:80 image  # Run container
docker ps                        # List running
docker ps -a                     # List all
docker logs -f container         # Follow logs
docker exec -it container bash   # Shell access
docker stop container            # Stop container
docker rm container              # Remove container

# Cleanup
docker system prune              # Clean all unused
docker image prune               # Clean unused images
docker container prune           # Clean stopped containers
docker volume prune              # Clean unused volumes
```

---

## Next Steps

Docker alone is great - but for multi-container apps, we need orchestration:

👉 [Docker Compose](./03-docker-compose.md)

---

## 📚 Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Hub](https://hub.docker.com/)
- [Dockerfile Best Practices](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Play with Docker](https://labs.play-with-docker.com/)
- [Killercoda Docker Labs](https://killercoda.com/playgrounds/scenario/docker)
