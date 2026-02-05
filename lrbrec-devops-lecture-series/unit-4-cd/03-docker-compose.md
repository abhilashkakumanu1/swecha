# Docker Compose

> 🎯 **Learning Objectives**:
>
> - Understand Docker Compose and when to use it
> - Write docker-compose.yml files
> - Manage multi-container applications
> - Use Compose for development environments

---

## What is Docker Compose?

Docker Compose is a tool for defining and running **multi-container Docker applications**.

### The Problem

Running a typical web app requires:

```bash
# Create network
docker network create myapp-net

# Run database
docker run -d \
  --name postgres \
  --network myapp-net \
  -e POSTGRES_PASSWORD=secret \
  -v pgdata:/var/lib/postgresql/data \
  postgres:15

# Run Redis
docker run -d \
  --name redis \
  --network myapp-net \
  redis:7

# Run app
docker run -d \
  --name web \
  --network myapp-net \
  -p 3000:3000 \
  -e DATABASE_URL=postgres://... \
  myapp:latest

# 😰 That's a lot of commands!
```

### The Solution - Docker Compose

```yaml
# docker-compose.yml
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/app
    depends_on:
      - db
      - redis

  db:
    image: postgres:15
    environment:
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7

volumes:
  pgdata:
```

```bash
# One command to start everything!
docker compose up

# One command to stop everything!
docker compose down
```

---

## Compose File Structure

```yaml
# Version (optional in Compose V2)
version: "3.8"

# Services (containers)
services:
  service-name:
    # Configuration...

# Volumes
volumes:
  volume-name:

# Networks
networks:
  network-name:

# Secrets (for sensitive data)
secrets:
  secret-name:
```

---

## Service Configuration

### Image-based Service

```yaml
services:
  nginx:
    image: nginx:latest
    ports:
      - "80:80"
```

### Build from Dockerfile

```yaml
services:
  web:
    build: .
    # Or with more options:
    build:
      context: .
      dockerfile: Dockerfile.prod
      args:
        NODE_ENV: production
```

### Port Mapping

```yaml
services:
  web:
    ports:
      - "3000:3000" # host:container
      - "8080:80" # Different ports
      - "127.0.0.1:3000:3000" # Only localhost
```

### Environment Variables

```yaml
services:
  web:
    environment:
      - NODE_ENV=production
      - DEBUG=false
    # Or:
    environment:
      NODE_ENV: production
      DEBUG: "false"
    # Or from file:
    env_file:
      - .env
      - .env.local
```

### Volumes

```yaml
services:
  web:
    volumes:
      # Named volume
      - data:/app/data
      # Bind mount
      - ./src:/app/src
      # Read-only bind mount
      - ./config:/app/config:ro

  db:
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  data:
  pgdata:
```

### Dependencies

```yaml
services:
  web:
    depends_on:
      - db
      - redis
    # With health check conditions:
    depends_on:
      db:
        condition: service_healthy
      redis:
        condition: service_started

  db:
    image: postgres:15
    healthcheck:
      test: ["CMD-SHELL", "pg_isready"]
      interval: 10s
      timeout: 5s
      retries: 5
```

### Restart Policies

```yaml
services:
  web:
    restart: always
    # Options:
    # - "no" (default)
    # - always
    # - on-failure
    # - unless-stopped
```

### Resource Limits

```yaml
services:
  web:
    deploy:
      resources:
        limits:
          cpus: "0.5"
          memory: 512M
        reservations:
          cpus: "0.25"
          memory: 256M
```

---

## Networks in Compose

```yaml
services:
  web:
    networks:
      - frontend
      - backend

  api:
    networks:
      - backend

  db:
    networks:
      - backend

networks:
  frontend:
  backend:
    driver: bridge
```

By default, Compose creates one network for all services. Services can reach each other by service name.

---

## 🔧 Demo: Full-Stack App

Let's build a complete app with frontend, backend, and database!

### Project Structure

```
fullstack-demo/
├── docker-compose.yml
├── frontend/
│   ├── Dockerfile
│   ├── package.json
│   └── index.html
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── index.js
└── .env
```

### Backend (Node.js + Express)

```javascript
// backend/index.js
const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", service: "backend" });
});

app.get("/api/messages", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM messages ORDER BY created_at DESC LIMIT 10",
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/messages", async (req, res) => {
  const { text } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO messages (text) VALUES ($1) RETURNING *",
      [text],
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Initialize database
async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      text TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log("Database initialized");
}

const PORT = process.env.PORT || 3001;
app.listen(PORT, async () => {
  await initDB();
  console.log(`Backend running on port ${PORT}`);
});
```

```dockerfile
# backend/Dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

EXPOSE 3001

CMD ["node", "index.js"]
```

### Frontend (Simple HTML)

```html
<!-- frontend/index.html -->
<!DOCTYPE html>
<html>
  <head>
    <title>Docker Compose Demo</title>
    <style>
      body {
        font-family: sans-serif;
        max-width: 600px;
        margin: 50px auto;
      }
      #messages {
        border: 1px solid #ccc;
        padding: 10px;
        min-height: 200px;
      }
      .message {
        padding: 5px;
        border-bottom: 1px solid #eee;
      }
      input {
        width: 70%;
        padding: 10px;
      }
      button {
        padding: 10px 20px;
      }
    </style>
  </head>
  <body>
    <h1>Docker Compose Demo</h1>
    <div id="messages"></div>
    <br />
    <input type="text" id="input" placeholder="Type a message..." />
    <button onclick="sendMessage()">Send</button>

    <script>
      const API = "/api";

      async function loadMessages() {
        const res = await fetch(`${API}/messages`);
        const messages = await res.json();
        document.getElementById("messages").innerHTML = messages
          .map((m) => `<div class="message">${m.text}</div>`)
          .join("");
      }

      async function sendMessage() {
        const input = document.getElementById("input");
        const text = input.value;
        if (!text) return;

        await fetch(`${API}/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text }),
        });

        input.value = "";
        loadMessages();
      }

      loadMessages();
      setInterval(loadMessages, 5000);
    </script>
  </body>
</html>
```

```dockerfile
# frontend/Dockerfile
FROM nginx:alpine
COPY index.html /usr/share/nginx/html/
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

```nginx
# frontend/nginx.conf
server {
    listen 80;

    location / {
        root /usr/share/nginx/html;
        index index.html;
    }

    location /api {
        proxy_pass http://backend:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Docker Compose File

```yaml
# docker-compose.yml
version: "3.8"

services:
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

  backend:
    build: ./backend
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/app
      PORT: 3001
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: app
      POSTGRES_PASSWORD: secret
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
```

### Run It!

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Visit http://localhost

# Stop everything
docker compose down

# Stop and remove volumes
docker compose down -v
```

---

## Compose Commands

```bash
# Start services
docker compose up                  # Foreground
docker compose up -d               # Detached (background)
docker compose up --build          # Rebuild images first

# Stop services
docker compose down                # Stop and remove containers
docker compose down -v             # Also remove volumes
docker compose stop                # Just stop (don't remove)

# View status
docker compose ps                  # List services
docker compose logs                # View logs
docker compose logs -f backend     # Follow specific service

# Execute commands
docker compose exec backend sh     # Shell into service
docker compose exec db psql -U postgres  # Database shell

# Scaling (for stateless services)
docker compose up -d --scale web=3

# Restart
docker compose restart
docker compose restart backend

# Pull latest images
docker compose pull

# Build images
docker compose build
docker compose build --no-cache
```

---

## Development vs Production

### Development Compose

```yaml
# docker-compose.yml (development)
services:
  web:
    build: .
    volumes:
      - .:/app # Live code reload
      - /app/node_modules # Don't overwrite node_modules
    environment:
      NODE_ENV: development
      DEBUG: "true"
    command: npm run dev # Development command
```

### Production Compose

```yaml
# docker-compose.prod.yml
services:
  web:
    image: myapp:${VERSION:-latest}
    # No volume mounts
    environment:
      NODE_ENV: production
    restart: always
    deploy:
      resources:
        limits:
          memory: 512M
```

### Using Multiple Files

```bash
# Development
docker compose up

# Production
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d

# Or use COMPOSE_FILE env
export COMPOSE_FILE=docker-compose.yml:docker-compose.prod.yml
docker compose up -d
```

---

## Environment Variables

### Using .env File

```bash
# .env
POSTGRES_PASSWORD=supersecret
APP_VERSION=1.2.3
NODE_ENV=production
```

```yaml
# docker-compose.yml
services:
  db:
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}

  web:
    image: myapp:${APP_VERSION:-latest}
    environment:
      NODE_ENV: ${NODE_ENV}
```

### Variable Substitution

```yaml
services:
  web:
    image: myapp:${VERSION:-latest}     # Default if not set
    image: myapp:${VERSION:?required}   # Error if not set
    environment:
      - DATABASE_URL=${DATABASE_URL}
```

---

## 🏋️ Exercises

### Exercise 1: WordPress Stack

Create a docker-compose.yml for WordPress with MySQL:

```yaml
# Your task!
# Hint: Use wordpress and mysql images
# Hint: WordPress needs WORDPRESS_DB_HOST, WORDPRESS_DB_PASSWORD
# Hint: MySQL needs MYSQL_ROOT_PASSWORD, MYSQL_DATABASE
```

### Exercise 2: Add phpMyAdmin

Extend Exercise 1 to include phpMyAdmin for database management.

### Exercise 3: Development Environment

Create a Compose file for your favorite tech stack with:

- Hot reload for development
- Database with persistent storage
- Adminer or similar for database GUI

---

## Common Patterns

### Wait for Database

```yaml
services:
  web:
    depends_on:
      db:
        condition: service_healthy

  db:
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 5s
      retries: 5
```

### Share Environment Across Services

```yaml
x-common-env: &common-env
  NODE_ENV: production
  LOG_LEVEL: info

services:
  web:
    environment:
      <<: *common-env
      PORT: 3000

  worker:
    environment:
      <<: *common-env
      QUEUE: default
```

### One-off Commands

```bash
# Run migrations
docker compose run --rm web npm run migrate

# Run tests
docker compose run --rm web npm test

# Database backup
docker compose exec db pg_dump -U postgres app > backup.sql
```

---

## Next Steps

Now that we can containerize and orchestrate applications, let's learn about testing in CD:

👉 [Testing with Selenium](./04-testing-selenium.md)

---

## 📚 Resources

- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Compose File Reference](https://docs.docker.com/compose/compose-file/)
- [Awesome Compose Examples](https://github.com/docker/awesome-compose)
- [Docker Compose in Production](https://docs.docker.com/compose/production/)
