# Unit 4: CD Hands-On Labs

> 🎯 **Goal**: Build complete CD pipelines with Docker, Compose, and E2E testing

---

## Lab Setup

### Option 1: Killercoda (Recommended) ⭐

- **Docker**: https://killercoda.com/playgrounds/scenario/docker
- **Kubernetes**: https://killercoda.com/playgrounds/scenario/kubernetes

### Option 2: Local

- Docker Desktop installed
- Git installed
- VS Code or preferred editor

---

## Lab 1: Docker Fundamentals

### 🎯 Objective

Build and run a containerized application from scratch.

### Part A: Running Containers

```bash
# 1. Run hello-world
docker run hello-world

# 2. Run an interactive container
docker run -it ubuntu:22.04 bash

# Inside the container:
cat /etc/os-release
apt update && apt install -y cowsay
/usr/games/cowsay "Hello Docker!"
exit

# 3. Run a web server
docker run -d -p 8080:80 --name web nginx

# Test it
curl http://localhost:8080

# View logs
docker logs web

# Get a shell
docker exec -it web bash
cat /etc/nginx/nginx.conf
exit

# Clean up
docker rm -f web
```

### Part B: Build Your Own Image

Create a simple Node.js API:

```bash
mkdir docker-lab && cd docker-lab

# Create app
cat > index.js << 'EOF'
const http = require('http');
const os = require('os');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    message: 'Hello from Docker!',
    hostname: os.hostname(),
    platform: os.platform(),
    uptime: process.uptime()
  }));
});

server.listen(3000, () => {
  console.log('Server running on port 3000');
});
EOF

# Create Dockerfile
cat > Dockerfile << 'EOF'
FROM node:20-alpine

WORKDIR /app

COPY index.js .

EXPOSE 3000

CMD ["node", "index.js"]
EOF

# Build
docker build -t my-api:v1 .

# Run
docker run -d -p 3000:3000 --name api my-api:v1

# Test
curl http://localhost:3000 | jq

# Check image size
docker images my-api:v1

# Clean up
docker rm -f api
```

### Part C: Multi-Stage Build

Optimize a Go application:

```bash
mkdir go-app && cd go-app

# Create Go app
cat > main.go << 'EOF'
package main

import (
    "fmt"
    "net/http"
    "os"
)

func main() {
    http.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
        hostname, _ := os.Hostname()
        fmt.Fprintf(w, "Hello from Go! Hostname: %s\n", hostname)
    })

    fmt.Println("Server starting on :8080")
    http.ListenAndServe(":8080", nil)
}
EOF

# Create multi-stage Dockerfile
cat > Dockerfile << 'EOF'
# Build stage
FROM golang:1.21-alpine AS builder

WORKDIR /app
COPY main.go .
RUN go build -o server main.go

# Production stage
FROM alpine:3.18

WORKDIR /app
COPY --from=builder /app/server .

EXPOSE 8080
CMD ["./server"]
EOF

# Build and compare sizes
docker build -t go-single -f - . << 'EOF'
FROM golang:1.21
WORKDIR /app
COPY main.go .
RUN go build -o server main.go
CMD ["./server"]
EOF

docker build -t go-multi .

# Compare!
docker images | grep go-

# The multi-stage image should be ~10MB vs ~800MB!
```

### ✅ Checkpoint

You should now be able to:

- [ ] Run containers interactively and in background
- [ ] Build images from Dockerfile
- [ ] Use multi-stage builds for optimization
- [ ] Manage containers (logs, exec, rm)

---

## Lab 2: Docker Compose Application

### 🎯 Objective

Build a multi-container application with database and API.

### Part A: Create the Application

```bash
mkdir compose-lab && cd compose-lab

# Create backend API
mkdir backend && cd backend

cat > package.json << 'EOF'
{
  "name": "backend",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "express": "^4.18.2",
    "pg": "^8.11.3"
  }
}
EOF

cat > index.js << 'EOF'
const express = require('express');
const { Pool } = require('pg');

const app = express();
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Initialize database
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS todos (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      completed BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);
  console.log('Database initialized');
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/todos', async (req, res) => {
  const result = await pool.query('SELECT * FROM todos ORDER BY created_at DESC');
  res.json(result.rows);
});

app.post('/todos', async (req, res) => {
  const { title } = req.body;
  const result = await pool.query(
    'INSERT INTO todos (title) VALUES ($1) RETURNING *',
    [title]
  );
  res.json(result.rows[0]);
});

app.patch('/todos/:id', async (req, res) => {
  const { id } = req.params;
  const { completed } = req.body;
  const result = await pool.query(
    'UPDATE todos SET completed = $1 WHERE id = $2 RETURNING *',
    [completed, id]
  );
  res.json(result.rows[0]);
});

app.delete('/todos/:id', async (req, res) => {
  const { id } = req.params;
  await pool.query('DELETE FROM todos WHERE id = $1', [id]);
  res.json({ deleted: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  await initDB();
  console.log(`Server running on port ${PORT}`);
});
EOF

cat > Dockerfile << 'EOF'
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["node", "index.js"]
EOF

cd ..
```

### Part B: Create Docker Compose

```yaml
# docker-compose.yml
version: "3.8"

services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/todos
      PORT: 3000
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "-q", "--spider", "http://localhost:3000/health"]
      interval: 10s
      timeout: 5s
      retries: 3

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: todos
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  adminer:
    image: adminer
    ports:
      - "8080:8080"
    depends_on:
      - db

volumes:
  pgdata:
```

### Part C: Run and Test

```bash
# Start everything
docker compose up -d

# Wait for services
sleep 10

# Check health
curl http://localhost:3000/health | jq

# Create todos
curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Learn Docker"}'

curl -X POST http://localhost:3000/todos \
  -H "Content-Type: application/json" \
  -d '{"title": "Build CD Pipeline"}'

# List todos
curl http://localhost:3000/todos | jq

# Mark as complete
curl -X PATCH http://localhost:3000/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'

# Visit Adminer
echo "Adminer available at http://localhost:8080"
echo "Server: db, User: postgres, Password: secret"

# View logs
docker compose logs -f backend

# Cleanup
docker compose down
docker compose down -v  # Also remove volume
```

### ✅ Checkpoint

You should now be able to:

- [ ] Write docker-compose.yml files
- [ ] Use depends_on with health checks
- [ ] Connect services via Docker networks
- [ ] Persist data with volumes

---

## Lab 3: E2E Testing with Selenium

### 🎯 Objective

Add E2E tests to a web application and run in CI.

### Part A: Create Test Application

```bash
mkdir e2e-lab && cd e2e-lab

# Create simple web app
mkdir app
cat > app/index.html << 'EOF'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Todo App</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 500px; margin: 50px auto; }
    .todo { padding: 10px; border-bottom: 1px solid #eee; display: flex; align-items: center; }
    .todo.completed span { text-decoration: line-through; color: #888; }
    .todo input[type="checkbox"] { margin-right: 10px; }
    #new-todo { width: 100%; padding: 10px; font-size: 16px; }
    .error { color: red; padding: 10px; }
    .success { color: green; padding: 10px; }
  </style>
</head>
<body>
  <h1>Todo List</h1>
  <input type="text" id="new-todo" placeholder="What needs to be done?" autofocus>
  <div id="message"></div>
  <div id="todos"></div>

  <script>
    const API = '/api';

    async function loadTodos() {
      try {
        const res = await fetch(`${API}/todos`);
        const todos = await res.json();
        document.getElementById('todos').innerHTML = todos.map(todo => `
          <div class="todo ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <input type="checkbox" ${todo.completed ? 'checked' : ''} onchange="toggleTodo(${todo.id}, this.checked)">
            <span>${todo.title}</span>
          </div>
        `).join('');
      } catch (err) {
        showMessage('Failed to load todos', 'error');
      }
    }

    async function addTodo(title) {
      try {
        await fetch(`${API}/todos`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title })
        });
        showMessage('Todo added!', 'success');
        loadTodos();
      } catch (err) {
        showMessage('Failed to add todo', 'error');
      }
    }

    async function toggleTodo(id, completed) {
      await fetch(`${API}/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed })
      });
      loadTodos();
    }

    function showMessage(text, type) {
      const msg = document.getElementById('message');
      msg.textContent = text;
      msg.className = type;
      setTimeout(() => msg.textContent = '', 3000);
    }

    document.getElementById('new-todo').addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && e.target.value.trim()) {
        addTodo(e.target.value.trim());
        e.target.value = '';
      }
    });

    loadTodos();
  </script>
</body>
</html>
EOF

# Create nginx config with API proxy
cat > app/nginx.conf << 'EOF'
server {
    listen 80;

    location / {
        root /usr/share/nginx/html;
        index index.html;
    }

    location /api {
        proxy_pass http://backend:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
    }
}
EOF

cat > app/Dockerfile << 'EOF'
FROM nginx:alpine
COPY index.html /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
EOF
```

### Part B: Create Selenium Tests

```bash
mkdir tests

cat > tests/requirements.txt << 'EOF'
selenium==4.15.0
pytest==7.4.3
webdriver-manager==4.0.1
EOF

cat > tests/conftest.py << 'EOF'
import os
import pytest
from selenium import webdriver

@pytest.fixture(scope="session")
def driver():
    options = webdriver.ChromeOptions()
    options.add_argument("--headless")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    selenium_url = os.environ.get("SELENIUM_URL", "http://localhost:4444")

    driver = webdriver.Remote(
        command_executor=selenium_url,
        options=options
    )
    driver.implicitly_wait(10)
    yield driver
    driver.quit()

@pytest.fixture
def base_url():
    return os.environ.get("APP_URL", "http://frontend")

@pytest.fixture
def app(driver, base_url):
    driver.get(base_url)
    return driver
EOF

cat > tests/test_todo.py << 'EOF'
import pytest
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import time

class TestTodoApp:

    def test_page_loads(self, app):
        """Test that the page loads with correct title"""
        assert "Todo" in app.title
        heading = app.find_element(By.TAG_NAME, "h1")
        assert "Todo" in heading.text

    def test_add_todo(self, app):
        """Test adding a new todo item"""
        # Clear any existing todos first
        input_field = app.find_element(By.ID, "new-todo")

        # Add a todo
        todo_text = f"Test todo {time.time()}"
        input_field.send_keys(todo_text)
        input_field.send_keys(Keys.RETURN)

        # Wait for success message
        WebDriverWait(app, 10).until(
            EC.text_to_be_present_in_element((By.ID, "message"), "added")
        )

        # Verify todo appears
        todos = app.find_element(By.ID, "todos")
        assert todo_text in todos.text

    def test_complete_todo(self, app):
        """Test marking a todo as complete"""
        # First add a todo
        input_field = app.find_element(By.ID, "new-todo")
        todo_text = f"Complete me {time.time()}"
        input_field.send_keys(todo_text)
        input_field.send_keys(Keys.RETURN)

        # Wait for it to appear
        time.sleep(1)

        # Find and click checkbox
        todos = app.find_elements(By.CLASS_NAME, "todo")
        for todo in todos:
            if todo_text in todo.text:
                checkbox = todo.find_element(By.TAG_NAME, "input")
                checkbox.click()
                break

        # Wait and verify completed class
        time.sleep(1)
        app.refresh()
        time.sleep(1)

        todos = app.find_elements(By.CLASS_NAME, "todo")
        found = False
        for todo in todos:
            if todo_text in todo.text:
                found = True
                assert "completed" in todo.get_attribute("class")
        assert found, f"Todo '{todo_text}' not found"
EOF
```

### Part C: Create Docker Compose

```yaml
# docker-compose.yml
version: "3.8"

services:
  frontend:
    build: ./app
    ports:
      - "80:80"
    depends_on:
      - backend

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/todos
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: todos
      POSTGRES_PASSWORD: secret
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  selenium:
    image: selenium/standalone-chrome:latest
    ports:
      - "4444:4444"
      - "7900:7900"
    shm_size: 2g

  tests:
    image: python:3.11-slim
    working_dir: /tests
    volumes:
      - ./tests:/tests
    environment:
      APP_URL: http://frontend
      SELENIUM_URL: http://selenium:4444
    command: >
      bash -c "
        pip install -r requirements.txt &&
        pytest -v --tb=short
      "
    depends_on:
      - frontend
      - selenium
    profiles:
      - test
```

### Part D: Run Tests

```bash
# Start app
docker compose up -d frontend backend db selenium

# Wait for services
sleep 15

# Run tests
docker compose run --rm tests

# Watch browser (optional)
echo "View browser at http://localhost:7900"
echo "Password: secret"

# Clean up
docker compose down
```

### ✅ Checkpoint

You should now be able to:

- [ ] Write Selenium tests in Python
- [ ] Run Selenium in Docker
- [ ] Create test infrastructure with Compose
- [ ] Debug tests visually with noVNC

---

## Lab 4: Complete CD Pipeline

### 🎯 Objective

Build a full CD pipeline with GitHub Actions.

### Create GitHub Actions Workflow

```yaml
# .github/workflows/cd.yml
name: CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  # ============ LINT & TEST ============
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"

      - name: Install backend deps
        working-directory: ./backend
        run: npm install

      - name: Run unit tests
        working-directory: ./backend
        run: npm test || echo "No tests yet"

  # ============ BUILD ============
  build:
    runs-on: ubuntu-latest
    needs: test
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

      - name: Build and push backend
        uses: docker/build-push-action@v5
        with:
          context: ./backend
          push: ${{ github.event_name == 'push' }}
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/backend:${{ github.sha }}
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/backend:latest

      - name: Build and push frontend
        uses: docker/build-push-action@v5
        with:
          context: ./app
          push: ${{ github.event_name == 'push' }}
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/frontend:${{ github.sha }}
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/frontend:latest

  # ============ E2E TESTS ============
  e2e:
    runs-on: ubuntu-latest
    needs: build
    if: github.event_name == 'push'

    steps:
      - uses: actions/checkout@v4

      - name: Start services
        run: docker compose up -d frontend backend db selenium

      - name: Wait for services
        run: |
          echo "Waiting for services to be ready..."
          sleep 20
          curl -f http://localhost/api/health || exit 1

      - name: Run E2E tests
        run: docker compose run --rm tests

      - name: Upload test artifacts
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: selenium-logs
          path: /tmp/selenium*.log

      - name: Cleanup
        if: always()
        run: docker compose down -v

  # ============ DEPLOY ============
  deploy-staging:
    runs-on: ubuntu-latest
    needs: e2e
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    environment: staging

    steps:
      - name: Deploy to staging
        run: |
          echo "Deploying to staging..."
          echo "Image: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}:${{ github.sha }}"
          # Add your deployment commands here

  deploy-production:
    runs-on: ubuntu-latest
    needs: deploy-staging
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    environment: production

    steps:
      - name: Deploy to production
        run: |
          echo "Deploying to production..."
          # Add your deployment commands here
```

### ✅ Final Checkpoint

You should now have:

- [ ] A containerized multi-service application
- [ ] Automated builds in CI
- [ ] E2E tests running in the pipeline
- [ ] Staged deployment (staging → production)

---

## 🏆 Challenge: Production-Ready App

Extend the labs to include:

1. **HTTPS**: Add SSL/TLS termination
2. **Monitoring**: Add Prometheus/Grafana
3. **Logging**: Centralized logging with ELK
4. **Scaling**: Horizontal scaling with replicas
5. **Secrets**: Use Docker secrets for passwords

---

## Next Unit

Congratulations on completing CD! Now let's learn about Configuration Management:

👉 [Unit 5: Configuration Management](../unit-5-config-mgmt/01-ansible-basics.md)
