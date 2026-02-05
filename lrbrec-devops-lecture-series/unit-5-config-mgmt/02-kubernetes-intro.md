# Kubernetes Introduction

> 🎯 **Learning Objectives**:
>
> - Understand container orchestration concepts
> - Learn Kubernetes architecture and components
> - Work with basic K8s resources
> - Deploy applications to Kubernetes

---

## Why Kubernetes?

### The Docker Problem

```
With Docker Alone:
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                            │
│   "I have 100 containers across 10 servers..."                            │
│                                                                            │
│   ❓ How do I distribute them?                                            │
│   ❓ What if a container crashes?                                         │
│   ❓ How do I scale to 500 containers?                                    │
│   ❓ How do containers find each other?                                   │
│   ❓ How do I update without downtime?                                    │
│   ❓ How do I manage secrets?                                             │
│                                                                            │
│   😰 Manual management = nightmare                                         │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

### The Kubernetes Solution

```
With Kubernetes:
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                            │
│   You: "I want 5 replicas of my app"                                      │
│   K8s: "Done. I'll keep them running."                                    │
│                                                                            │
│   You: "Scale to 20 replicas"                                             │
│   K8s: "Done. Distributed across nodes."                                  │
│                                                                            │
│   You: "Deploy new version"                                               │
│   K8s: "Rolling update in progress... Done. Zero downtime."              │
│                                                                            │
│   Container crashes...                                                     │
│   K8s: "Detected failure. Restarting container... Done."                  │
│                                                                            │
│   🎉 Self-healing, auto-scaling, production-ready                         │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Kubernetes Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           KUBERNETES CLUSTER                                │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        CONTROL PLANE                                 │   │
│  │                                                                      │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌────────────┐  │   │
│  │  │ API Server  │  │ Scheduler   │  │ Controller  │  │   etcd     │  │   │
│  │  │             │  │             │  │  Manager    │  │            │  │   │
│  │  │ REST API    │  │ Places pods │  │ Maintains   │  │ Key-Value  │  │   │
│  │  │ for cluster │  │ on nodes    │  │ desired     │  │ Database   │  │   │
│  │  │ mgmt        │  │             │  │ state       │  │            │  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └────────────┘  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│                                    │ kubectl                                │
│                                    ▼                                        │
│  ┌────────────────────────────────────────────────────────────────────┐    │
│  │                         WORKER NODES                                │    │
│  │                                                                     │    │
│  │  ┌─────────────────────┐        ┌─────────────────────┐            │    │
│  │  │     Node 1          │        │     Node 2          │            │    │
│  │  │  ┌───────────────┐  │        │  ┌───────────────┐  │            │    │
│  │  │  │    kubelet    │  │        │  │    kubelet    │  │            │    │
│  │  │  └───────────────┘  │        │  └───────────────┘  │            │    │
│  │  │  ┌───────────────┐  │        │  ┌───────────────┐  │            │    │
│  │  │  │  kube-proxy   │  │        │  │  kube-proxy   │  │            │    │
│  │  │  └───────────────┘  │        │  └───────────────┘  │            │    │
│  │  │  ┌─────┐ ┌─────┐   │        │  ┌─────┐ ┌─────┐   │            │    │
│  │  │  │ Pod │ │ Pod │   │        │  │ Pod │ │ Pod │   │            │    │
│  │  │  └─────┘ └─────┘   │        │  └─────┘ └─────┘   │            │    │
│  │  └─────────────────────┘        └─────────────────────┘            │    │
│  └────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Components

| Component              | Description                                                   |
| ---------------------- | ------------------------------------------------------------- |
| **API Server**         | Front-end for the cluster (all communication goes through it) |
| **etcd**               | Distributed key-value store holding cluster state             |
| **Scheduler**          | Decides which node runs new pods                              |
| **Controller Manager** | Ensures desired state matches actual state                    |
| **kubelet**            | Agent on each node, manages pods                              |
| **kube-proxy**         | Network proxy for services                                    |

---

## Running Kubernetes Locally

### Option 1: Killercoda (Recommended for Learning)

https://killercoda.com/playgrounds/scenario/kubernetes

- Free browser-based K8s cluster
- No setup required!
- Perfect for practice

### Option 2: Minikube

```bash
# Install
brew install minikube  # macOS
# or
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
sudo install minikube-linux-amd64 /usr/local/bin/minikube

# Start cluster
minikube start

# Check status
minikube status
```

### Option 3: Docker Desktop

Enable Kubernetes in Docker Desktop settings (macOS/Windows).

### Option 4: kind (Kubernetes in Docker)

```bash
brew install kind  # macOS
kind create cluster
```

---

## kubectl - The Kubernetes CLI

```bash
# Install
brew install kubectl  # macOS
# or
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install kubectl /usr/local/bin/kubectl

# Verify
kubectl version --client
```

### kubectl Cheat Sheet

```bash
# Cluster info
kubectl cluster-info
kubectl get nodes

# Get resources
kubectl get pods
kubectl get pods -o wide         # More info
kubectl get pods -A              # All namespaces
kubectl get services
kubectl get deployments
kubectl get all                  # Everything

# Describe (detailed info)
kubectl describe pod <pod-name>
kubectl describe node <node-name>

# Logs
kubectl logs <pod-name>
kubectl logs -f <pod-name>       # Follow
kubectl logs <pod-name> -c <container>  # Specific container

# Execute command in pod
kubectl exec -it <pod-name> -- /bin/bash
kubectl exec <pod-name> -- ls /app

# Apply configuration
kubectl apply -f manifest.yaml
kubectl delete -f manifest.yaml

# Delete resource
kubectl delete pod <pod-name>

# Port forward
kubectl port-forward pod/<pod-name> 8080:80

# Scale
kubectl scale deployment <name> --replicas=5
```

---

## Namespaces

Namespaces are **virtual clusters** within a cluster.

```bash
# List namespaces
kubectl get namespaces

# Create namespace
kubectl create namespace dev
kubectl create namespace prod

# Use namespace
kubectl get pods -n dev
kubectl apply -f app.yaml -n dev

# Set default namespace
kubectl config set-context --current --namespace=dev
```

### Common Namespaces

| Namespace         | Purpose                                 |
| ----------------- | --------------------------------------- |
| `default`         | Default for resources without namespace |
| `kube-system`     | Kubernetes system components            |
| `kube-public`     | Publicly readable resources             |
| `kube-node-lease` | Node heartbeat leases                   |

---

## Pods

A Pod is the **smallest deployable unit** - one or more containers.

### Pod Manifest

```yaml
# pod.yaml
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  labels:
    app: nginx
spec:
  containers:
    - name: nginx
      image: nginx:latest
      ports:
        - containerPort: 80
      resources:
        requests:
          memory: "64Mi"
          cpu: "250m"
        limits:
          memory: "128Mi"
          cpu: "500m"
```

```bash
# Create pod
kubectl apply -f pod.yaml

# Check status
kubectl get pods
kubectl describe pod nginx-pod

# Access pod
kubectl port-forward pod/nginx-pod 8080:80
# Open http://localhost:8080

# Delete pod
kubectl delete pod nginx-pod
```

### Multi-Container Pod

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: web-with-sidecar
spec:
  containers:
    - name: web
      image: nginx
      ports:
        - containerPort: 80

    - name: log-collector
      image: busybox
      command: ["sh", "-c", "tail -f /var/log/nginx/access.log"]
      volumeMounts:
        - name: logs
          mountPath: /var/log/nginx

  volumes:
    - name: logs
      emptyDir: {}
```

---

## Deployments

Deployments manage **ReplicaSets** and provide declarative updates.

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
  labels:
    app: nginx
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
        - name: nginx
          image: nginx:1.21
          ports:
            - containerPort: 80
          resources:
            requests:
              memory: "64Mi"
              cpu: "50m"
            limits:
              memory: "128Mi"
              cpu: "100m"
```

```bash
# Apply deployment
kubectl apply -f deployment.yaml

# Check status
kubectl get deployments
kubectl get pods
kubectl rollout status deployment/nginx-deployment

# Scale
kubectl scale deployment nginx-deployment --replicas=5

# Update image (rolling update)
kubectl set image deployment/nginx-deployment nginx=nginx:1.22

# Check rollout history
kubectl rollout history deployment/nginx-deployment

# Rollback
kubectl rollout undo deployment/nginx-deployment
kubectl rollout undo deployment/nginx-deployment --to-revision=2
```

### Deployment Strategies

```yaml
spec:
  strategy:
    type: RollingUpdate # Default
    rollingUpdate:
      maxSurge: 1 # Max pods above desired
      maxUnavailable: 0 # Max pods below desired
```

```yaml
spec:
  strategy:
    type: Recreate # Kill all, then create new
```

---

## Services

Services provide **stable networking** for pods.

### Service Types

| Type             | Description               |
| ---------------- | ------------------------- |
| **ClusterIP**    | Internal only (default)   |
| **NodePort**     | Exposes on each node's IP |
| **LoadBalancer** | Cloud load balancer       |
| **ExternalName** | Maps to DNS name          |

### ClusterIP (Internal)

```yaml
# service.yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
spec:
  type: ClusterIP
  selector:
    app: nginx
  ports:
    - port: 80 # Service port
      targetPort: 80 # Container port
```

### NodePort (External Access)

```yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-nodeport
spec:
  type: NodePort
  selector:
    app: nginx
  ports:
    - port: 80
      targetPort: 80
      nodePort: 30080 # 30000-32767
```

```bash
# Access via: http://<node-ip>:30080
minikube service nginx-nodeport --url
```

### LoadBalancer (Cloud)

```yaml
apiVersion: v1
kind: Service
metadata:
  name: nginx-lb
spec:
  type: LoadBalancer
  selector:
    app: nginx
  ports:
    - port: 80
      targetPort: 80
```

---

## ConfigMaps

Store **non-sensitive** configuration.

### Creating ConfigMaps

```yaml
# configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  # Simple key-value
  DATABASE_HOST: "db.example.com"
  LOG_LEVEL: "debug"

  # File content
  app.properties: |
    server.port=8080
    app.name=MyApp
    feature.enabled=true
```

```bash
# Create from literal
kubectl create configmap app-config \
  --from-literal=DB_HOST=localhost \
  --from-literal=LOG_LEVEL=debug

# Create from file
kubectl create configmap app-config --from-file=config.properties
```

### Using ConfigMaps

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  template:
    spec:
      containers:
        - name: app
          image: myapp:latest

          # As environment variables
          envFrom:
            - configMapRef:
                name: app-config

          # Specific keys
          env:
            - name: DATABASE_URL
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: DATABASE_HOST

          # As volume (files)
          volumeMounts:
            - name: config
              mountPath: /etc/config

      volumes:
        - name: config
          configMap:
            name: app-config
```

---

## Secrets

Store **sensitive** data (passwords, tokens, keys).

### Creating Secrets

```yaml
# secret.yaml
apiVersion: v1
kind: Secret
metadata:
  name: app-secrets
type: Opaque
data:
  # Base64 encoded
  DB_PASSWORD: cGFzc3dvcmQxMjM= # password123
  API_KEY: YWJjMTIzeHl6 # abc123xyz
```

```bash
# Encode value
echo -n 'password123' | base64

# Create from literal
kubectl create secret generic app-secrets \
  --from-literal=DB_PASSWORD=password123 \
  --from-literal=API_KEY=abc123xyz

# Create from file
kubectl create secret generic tls-secret \
  --from-file=tls.crt \
  --from-file=tls.key
```

### Using Secrets

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
spec:
  template:
    spec:
      containers:
        - name: app
          image: myapp:latest

          # As environment variables
          envFrom:
            - secretRef:
                name: app-secrets

          # Specific key
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: app-secrets
                  key: DB_PASSWORD

          # As volume
          volumeMounts:
            - name: secrets
              mountPath: /etc/secrets
              readOnly: true

      volumes:
        - name: secrets
          secret:
            secretName: app-secrets
```

---

## Complete Application Example

### Full Stack App Manifests

```yaml
# namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: myapp
---
# configmap.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: myapp
data:
  NODE_ENV: "production"
  DB_HOST: "postgres-service"
  DB_NAME: "myapp"
---
# secret.yaml
apiVersion: v1
kind: Secret
metadata:
  name: db-secrets
  namespace: myapp
type: Opaque
data:
  POSTGRES_PASSWORD: cGFzc3dvcmQxMjM=
---
# postgres-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: postgres
  namespace: myapp
spec:
  replicas: 1
  selector:
    matchLabels:
      app: postgres
  template:
    metadata:
      labels:
        app: postgres
    spec:
      containers:
        - name: postgres
          image: postgres:15
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: db-secrets
                  key: POSTGRES_PASSWORD
            - name: POSTGRES_DB
              valueFrom:
                configMapKeyRef:
                  name: app-config
                  key: DB_NAME
          volumeMounts:
            - name: postgres-data
              mountPath: /var/lib/postgresql/data
      volumes:
        - name: postgres-data
          emptyDir: {}
---
# postgres-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: postgres-service
  namespace: myapp
spec:
  selector:
    app: postgres
  ports:
    - port: 5432
---
# app-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
  namespace: myapp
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
        - name: app
          image: myapp:latest
          ports:
            - containerPort: 3000
          envFrom:
            - configMapRef:
                name: app-config
            - secretRef:
                name: db-secrets
          resources:
            requests:
              memory: "128Mi"
              cpu: "100m"
            limits:
              memory: "256Mi"
              cpu: "200m"
          readinessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 10
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 15
            periodSeconds: 20
---
# app-service.yaml
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
  namespace: myapp
spec:
  type: NodePort
  selector:
    app: myapp
  ports:
    - port: 80
      targetPort: 3000
      nodePort: 30000
```

```bash
# Deploy everything
kubectl apply -f .

# Check status
kubectl get all -n myapp

# Access app
minikube service myapp-service -n myapp --url
```

---

## CI/CD with Kubernetes

### GitHub Actions Deployment

```yaml
# .github/workflows/deploy.yml
name: Deploy to Kubernetes

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          push: true
          tags: myregistry/myapp:${{ github.sha }}
        env:
          DOCKER_USERNAME: ${{ secrets.DOCKER_USERNAME }}
          DOCKER_PASSWORD: ${{ secrets.DOCKER_PASSWORD }}

      - name: Setup kubectl
        uses: azure/setup-kubectl@v3

      - name: Configure kubectl
        run: |
          echo "${{ secrets.KUBE_CONFIG }}" | base64 -d > kubeconfig
          export KUBECONFIG=kubeconfig

      - name: Deploy to Kubernetes
        run: |
          kubectl set image deployment/myapp \
            myapp=myregistry/myapp:${{ github.sha }} \
            -n production
          kubectl rollout status deployment/myapp -n production
```

---

## 🔧 Demo: Deploy Nginx with ConfigMap

```bash
# 1. Create namespace
kubectl create namespace demo

# 2. Create ConfigMap with custom nginx config
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: ConfigMap
metadata:
  name: nginx-config
  namespace: demo
data:
  index.html: |
    <!DOCTYPE html>
    <html>
    <head><title>Hello K8s!</title></head>
    <body>
      <h1>Hello from Kubernetes! 🚀</h1>
      <p>Served by Pod: \$(hostname)</p>
    </body>
    </html>
EOF

# 3. Create Deployment
cat <<EOF | kubectl apply -f -
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx
  namespace: demo
spec:
  replicas: 3
  selector:
    matchLabels:
      app: nginx
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
        - name: nginx
          image: nginx:alpine
          ports:
            - containerPort: 80
          volumeMounts:
            - name: html
              mountPath: /usr/share/nginx/html
      volumes:
        - name: html
          configMap:
            name: nginx-config
EOF

# 4. Create Service
cat <<EOF | kubectl apply -f -
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
  namespace: demo
spec:
  type: NodePort
  selector:
    app: nginx
  ports:
    - port: 80
      nodePort: 30080
EOF

# 5. Check resources
kubectl get all -n demo

# 6. Access (Killercoda or minikube)
kubectl port-forward svc/nginx-service 8080:80 -n demo
# Open http://localhost:8080

# 7. Scale
kubectl scale deployment nginx -n demo --replicas=5
kubectl get pods -n demo

# 8. Cleanup
kubectl delete namespace demo
```

---

## 🏋️ Exercises

### Exercise 1: Basic Deployment

1. Create a namespace called `exercise`
2. Deploy nginx with 2 replicas
3. Create a NodePort service
4. Access the nginx welcome page

### Exercise 2: ConfigMap and Secrets

1. Create a ConfigMap with app settings
2. Create a Secret with a database password
3. Create a deployment that uses both
4. Verify environment variables are set

### Exercise 3: Rolling Update

1. Deploy nginx:1.20
2. Update to nginx:1.21
3. Watch the rolling update with `kubectl get pods -w`
4. Rollback to previous version

---

## Next Steps

Now let's practice with hands-on labs:

👉 [Hands-on Labs](./03-hands-on-labs.md)

---

## 📚 Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [kubectl Cheat Sheet](https://kubernetes.io/docs/reference/kubectl/cheatsheet/)
- [Kubernetes the Hard Way](https://github.com/kelseyhightower/kubernetes-the-hard-way)
- [Killercoda K8s Playgrounds](https://killercoda.com/playgrounds/scenario/kubernetes)
- [KodeKloud K8s Course](https://kodekloud.com/courses/kubernetes-for-absolute-beginners/)
