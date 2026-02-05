# Hands-on Labs: Configuration Management

> 🎯 **Practice Time!**
>
> These labs will give you hands-on experience with Ansible and Kubernetes.

---

## 🔗 Practice Platforms

| Platform          | URL                             | Best For             |
| ----------------- | ------------------------------- | -------------------- |
| **Killercoda**    | https://killercoda.com/         | Both Ansible and K8s |
| **Play with K8s** | https://labs.play-with-k8s.com/ | Kubernetes clusters  |
| **KodeKloud**     | https://kodekloud.com/          | Structured learning  |

---

## Lab 1: Ansible Basics (Local)

### Setup

Launch Killercoda Ubuntu playground: https://killercoda.com/playgrounds/scenario/ubuntu

```bash
# Install Ansible
apt update && apt install -y ansible

# Verify
ansible --version

# Create project directory
mkdir -p ~/ansible-lab && cd ~/ansible-lab
```

### Task 1.1: Ad-hoc Commands

```bash
# Create local inventory
cat > hosts.ini << 'EOF'
localhost ansible_connection=local
EOF

# Test connectivity
ansible localhost -i hosts.ini -m ping

# Get system facts
ansible localhost -i hosts.ini -m setup | head -50

# Run a command
ansible localhost -i hosts.ini -m shell -a "uptime"

# Install a package
ansible localhost -i hosts.ini -m apt -a "name=htop state=present" --become

# Verify installation
which htop
```

### Task 1.2: First Playbook

```bash
# Create playbook
cat > first-playbook.yml << 'EOF'
---
- name: My First Playbook
  hosts: localhost
  connection: local
  become: yes

  tasks:
    - name: Print a message
      debug:
        msg: "Hello from Ansible! 🎉"

    - name: Get current date
      command: date
      register: current_date

    - name: Show the date
      debug:
        msg: "Current date is: {{ current_date.stdout }}"

    - name: Create a directory
      file:
        path: /tmp/ansible-demo
        state: directory
        mode: '0755'

    - name: Create a file with content
      copy:
        content: |
          Hello from Ansible!
          Created at: {{ ansible_date_time.iso8601 }}
          Host: {{ ansible_hostname }}
        dest: /tmp/ansible-demo/hello.txt

    - name: Show file content
      command: cat /tmp/ansible-demo/hello.txt
      register: file_content

    - name: Display file content
      debug:
        var: file_content.stdout_lines
EOF

# Run the playbook
ansible-playbook first-playbook.yml

# Verify
cat /tmp/ansible-demo/hello.txt
```

---

## Lab 2: Web Server Setup with Ansible

### Task 2.1: Install and Configure Nginx

```bash
cd ~/ansible-lab

# Create playbook
cat > nginx-setup.yml << 'EOF'
---
- name: Setup Nginx Web Server
  hosts: localhost
  connection: local
  become: yes

  vars:
    site_name: "My Awesome Site"
    http_port: 80

  tasks:
    - name: Update apt cache
      apt:
        update_cache: yes
        cache_valid_time: 3600

    - name: Install nginx
      apt:
        name: nginx
        state: present

    - name: Create custom index page
      copy:
        content: |
          <!DOCTYPE html>
          <html>
          <head>
            <title>{{ site_name }}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                text-align: center;
                padding: 50px;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
              }
              h1 { font-size: 3em; }
              .info { margin-top: 30px; }
            </style>
          </head>
          <body>
            <h1>🚀 {{ site_name }}</h1>
            <div class="info">
              <p>Deployed with Ansible</p>
              <p>Server: {{ ansible_hostname }}</p>
              <p>OS: {{ ansible_distribution }} {{ ansible_distribution_version }}</p>
              <p>Time: {{ ansible_date_time.iso8601 }}</p>
            </div>
          </body>
          </html>
        dest: /var/www/html/index.html
      notify: Restart nginx

    - name: Ensure nginx is running
      service:
        name: nginx
        state: started
        enabled: yes

    - name: Check if nginx is accessible
      uri:
        url: "http://localhost:{{ http_port }}"
        status_code: 200
      register: result

    - name: Show result
      debug:
        msg: "✅ Nginx is running and accessible!"

  handlers:
    - name: Restart nginx
      service:
        name: nginx
        state: restarted
EOF

# Run the playbook
ansible-playbook nginx-setup.yml

# Test
curl http://localhost
```

### Task 2.2: Use Templates

```bash
# Create templates directory
mkdir -p templates

# Create nginx template
cat > templates/nginx.conf.j2 << 'EOF'
server {
    listen {{ http_port }};
    server_name {{ server_name }};

    root /var/www/{{ site_name }};
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    # Custom headers
    add_header X-Served-By "Ansible-Managed-Server";
    add_header X-Deploy-Time "{{ ansible_date_time.iso8601 }}";
}
EOF

# Create playbook with template
cat > nginx-template.yml << 'EOF'
---
- name: Configure Nginx with Template
  hosts: localhost
  connection: local
  become: yes

  vars:
    site_name: mysite
    server_name: localhost
    http_port: 8080

  tasks:
    - name: Create site directory
      file:
        path: "/var/www/{{ site_name }}"
        state: directory

    - name: Create index page
      copy:
        content: "<h1>Hello from {{ site_name }}!</h1>"
        dest: "/var/www/{{ site_name }}/index.html"

    - name: Configure nginx site
      template:
        src: templates/nginx.conf.j2
        dest: /etc/nginx/sites-available/{{ site_name }}

    - name: Enable site
      file:
        src: /etc/nginx/sites-available/{{ site_name }}
        dest: /etc/nginx/sites-enabled/{{ site_name }}
        state: link
      notify: Reload nginx

    - name: Remove default site
      file:
        path: /etc/nginx/sites-enabled/default
        state: absent
      notify: Reload nginx

  handlers:
    - name: Reload nginx
      service:
        name: nginx
        state: reloaded
EOF

# Run
ansible-playbook nginx-template.yml

# Test
curl -I http://localhost:8080
```

---

## Lab 3: Ansible Roles

### Task 3.1: Create a Role

```bash
cd ~/ansible-lab

# Create role structure
mkdir -p roles/webserver/{tasks,handlers,templates,defaults,vars}

# Create default variables
cat > roles/webserver/defaults/main.yml << 'EOF'
---
webserver_port: 80
webserver_name: "Ansible Managed Site"
EOF

# Create tasks
cat > roles/webserver/tasks/main.yml << 'EOF'
---
- name: Install nginx
  apt:
    name: nginx
    state: present
    update_cache: yes

- name: Create index page
  template:
    src: index.html.j2
    dest: /var/www/html/index.html
  notify: Restart nginx

- name: Ensure nginx is running
  service:
    name: nginx
    state: started
    enabled: yes
EOF

# Create handler
cat > roles/webserver/handlers/main.yml << 'EOF'
---
- name: Restart nginx
  service:
    name: nginx
    state: restarted
EOF

# Create template
cat > roles/webserver/templates/index.html.j2 << 'EOF'
<!DOCTYPE html>
<html>
<head><title>{{ webserver_name }}</title></head>
<body>
  <h1>{{ webserver_name }}</h1>
  <p>Port: {{ webserver_port }}</p>
  <p>Managed by Ansible Role</p>
</body>
</html>
EOF

# Create playbook using role
cat > site.yml << 'EOF'
---
- name: Setup Web Servers
  hosts: localhost
  connection: local
  become: yes

  roles:
    - role: webserver
      webserver_name: "My Production Site"
      webserver_port: 80
EOF

# Run
ansible-playbook site.yml

# Verify
curl http://localhost
```

---

## Lab 4: Ansible Vault

### Task 4.1: Encrypted Secrets

```bash
cd ~/ansible-lab

# Create vault password file
echo "mysecretpassword" > .vault_pass
chmod 600 .vault_pass

# Create encrypted secrets file
ansible-vault create secrets.yml --vault-password-file .vault_pass << 'EOF'
---
db_password: supersecret123
api_key: abc123xyz456
EOF

# View encrypted file (raw)
cat secrets.yml

# View decrypted
ansible-vault view secrets.yml --vault-password-file .vault_pass

# Create playbook using secrets
cat > deploy-with-secrets.yml << 'EOF'
---
- name: Deploy with Secrets
  hosts: localhost
  connection: local

  vars_files:
    - secrets.yml

  tasks:
    - name: Show that we have secrets (masked)
      debug:
        msg: "DB Password length: {{ db_password | length }} chars"

    - name: Create config file with secrets
      copy:
        content: |
          # Application Config
          DATABASE_URL=postgres://user:{{ db_password }}@localhost/mydb
          API_KEY={{ api_key }}
        dest: /tmp/app-config.env
        mode: '0600'

    - name: Verify config created
      command: cat /tmp/app-config.env
      register: config_content

    - name: Show config (in real life, don't do this!)
      debug:
        var: config_content.stdout_lines
EOF

# Run with vault password
ansible-playbook deploy-with-secrets.yml --vault-password-file .vault_pass
```

---

## Lab 5: Kubernetes Basics

### Setup

Launch Killercoda K8s playground: https://killercoda.com/playgrounds/scenario/kubernetes

```bash
# Verify cluster
kubectl cluster-info
kubectl get nodes
```

### Task 5.1: First Pod

```bash
# Create pod manifest
cat > nginx-pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: nginx-pod
  labels:
    app: nginx
spec:
  containers:
    - name: nginx
      image: nginx:alpine
      ports:
        - containerPort: 80
EOF

# Apply
kubectl apply -f nginx-pod.yaml

# Check status
kubectl get pods
kubectl get pods -o wide

# Get details
kubectl describe pod nginx-pod

# Check logs
kubectl logs nginx-pod

# Access the pod
kubectl port-forward pod/nginx-pod 8080:80 &

# Test (in another terminal or after a moment)
curl localhost:8080

# Execute command in pod
kubectl exec nginx-pod -- cat /etc/nginx/nginx.conf
kubectl exec -it nginx-pod -- /bin/sh

# Clean up
kubectl delete pod nginx-pod
```

### Task 5.2: Deployment and Service

```bash
# Create deployment
cat > nginx-deployment.yaml << 'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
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
          resources:
            requests:
              memory: "64Mi"
              cpu: "50m"
            limits:
              memory: "128Mi"
              cpu: "100m"
EOF

# Apply
kubectl apply -f nginx-deployment.yaml

# Check pods
kubectl get pods -l app=nginx
kubectl get deployments

# Create service
cat > nginx-service.yaml << 'EOF'
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
spec:
  type: NodePort
  selector:
    app: nginx
  ports:
    - port: 80
      targetPort: 80
      nodePort: 30080
EOF

kubectl apply -f nginx-service.yaml

# Check service
kubectl get services

# Test (get node IP first on Killercoda)
curl localhost:30080

# Scale deployment
kubectl scale deployment nginx-deployment --replicas=5
kubectl get pods -l app=nginx

# Watch pods
kubectl get pods -w

# Clean up
kubectl delete -f nginx-deployment.yaml
kubectl delete -f nginx-service.yaml
```

---

## Lab 6: ConfigMaps and Secrets

### Task 6.1: ConfigMap

```bash
# Create ConfigMap
cat > app-configmap.yaml << 'EOF'
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
data:
  APP_ENV: "production"
  LOG_LEVEL: "info"
  index.html: |
    <!DOCTYPE html>
    <html>
    <head><title>K8s Demo</title></head>
    <body>
      <h1>Hello from Kubernetes ConfigMap!</h1>
      <p>Environment: production</p>
    </body>
    </html>
EOF

kubectl apply -f app-configmap.yaml

# View ConfigMap
kubectl get configmap app-config
kubectl describe configmap app-config

# Use ConfigMap in pod
cat > configmap-pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: configmap-demo
spec:
  containers:
    - name: nginx
      image: nginx:alpine
      ports:
        - containerPort: 80
      env:
        - name: APP_ENVIRONMENT
          valueFrom:
            configMapKeyRef:
              name: app-config
              key: APP_ENV
        - name: LOGGING_LEVEL
          valueFrom:
            configMapKeyRef:
              name: app-config
              key: LOG_LEVEL
      volumeMounts:
        - name: html
          mountPath: /usr/share/nginx/html
  volumes:
    - name: html
      configMap:
        name: app-config
        items:
          - key: index.html
            path: index.html
EOF

kubectl apply -f configmap-pod.yaml

# Verify environment variables
kubectl exec configmap-demo -- env | grep -E "APP|LOG"

# Test the HTML
kubectl port-forward pod/configmap-demo 8080:80 &
curl localhost:8080
```

### Task 6.2: Secrets

```bash
# Create secret
kubectl create secret generic db-secrets \
  --from-literal=DB_USER=admin \
  --from-literal=DB_PASSWORD=supersecret123

# View secret (encoded)
kubectl get secret db-secrets -o yaml

# Use secret in pod
cat > secret-pod.yaml << 'EOF'
apiVersion: v1
kind: Pod
metadata:
  name: secret-demo
spec:
  containers:
    - name: app
      image: busybox
      command: ['sh', '-c', 'echo "DB_USER=$DB_USER" && echo "DB_PASSWORD=$DB_PASSWORD" && sleep 3600']
      env:
        - name: DB_USER
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: DB_USER
        - name: DB_PASSWORD
          valueFrom:
            secretKeyRef:
              name: db-secrets
              key: DB_PASSWORD
EOF

kubectl apply -f secret-pod.yaml

# Check logs (shows env vars)
sleep 5 && kubectl logs secret-demo
```

---

## Lab 7: Full Stack Deployment

### Task 7.1: Deploy Complete Application

```bash
# Create namespace
kubectl create namespace fullstack

# Create all resources
cat > fullstack-app.yaml << 'EOF'
---
# ConfigMap
apiVersion: v1
kind: ConfigMap
metadata:
  name: app-config
  namespace: fullstack
data:
  REDIS_HOST: "redis-service"
---
# Redis Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: fullstack
spec:
  replicas: 1
  selector:
    matchLabels:
      app: redis
  template:
    metadata:
      labels:
        app: redis
    spec:
      containers:
        - name: redis
          image: redis:alpine
          ports:
            - containerPort: 6379
---
# Redis Service
apiVersion: v1
kind: Service
metadata:
  name: redis-service
  namespace: fullstack
spec:
  selector:
    app: redis
  ports:
    - port: 6379
---
# Web App Deployment
apiVersion: apps/v1
kind: Deployment
metadata:
  name: webapp
  namespace: fullstack
spec:
  replicas: 3
  selector:
    matchLabels:
      app: webapp
  template:
    metadata:
      labels:
        app: webapp
    spec:
      containers:
        - name: webapp
          image: nginx:alpine
          ports:
            - containerPort: 80
          envFrom:
            - configMapRef:
                name: app-config
---
# Web App Service
apiVersion: v1
kind: Service
metadata:
  name: webapp-service
  namespace: fullstack
spec:
  type: NodePort
  selector:
    app: webapp
  ports:
    - port: 80
      nodePort: 30000
EOF

kubectl apply -f fullstack-app.yaml

# Check all resources
kubectl get all -n fullstack

# Test connectivity
kubectl exec -n fullstack deployment/webapp -- env | grep REDIS

# Scale web app
kubectl scale deployment webapp -n fullstack --replicas=5
kubectl get pods -n fullstack -l app=webapp

# Clean up
kubectl delete namespace fullstack
```

---

## Lab 8: Rolling Updates

### Task 8.1: Deployment Updates

```bash
# Create initial deployment
cat > rolling-demo.yaml << 'EOF'
apiVersion: apps/v1
kind: Deployment
metadata:
  name: rolling-demo
spec:
  replicas: 4
  selector:
    matchLabels:
      app: rolling-demo
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: rolling-demo
    spec:
      containers:
        - name: nginx
          image: nginx:1.20
          ports:
            - containerPort: 80
EOF

kubectl apply -f rolling-demo.yaml

# Watch pods
kubectl get pods -l app=rolling-demo -w &

# Check current image
kubectl get deployment rolling-demo -o jsonpath='{.spec.template.spec.containers[0].image}'

# Update image (rolling update happens)
kubectl set image deployment/rolling-demo nginx=nginx:1.21

# Check rollout status
kubectl rollout status deployment/rolling-demo

# View history
kubectl rollout history deployment/rolling-demo

# Rollback
kubectl rollout undo deployment/rolling-demo

# Verify rollback
kubectl get deployment rolling-demo -o jsonpath='{.spec.template.spec.containers[0].image}'
```

---

## Challenges

### Challenge 1: Complete Ansible Playbook

Create an Ansible playbook that:

1. Installs Docker
2. Creates a Docker network
3. Runs an nginx container
4. Runs a redis container
5. Verifies both are running

### Challenge 2: Kubernetes Multi-tier App

Deploy a multi-tier application:

1. Frontend: nginx with custom ConfigMap
2. Backend: busybox with environment secrets
3. Database: redis with persistent storage
4. All connected via services

### Challenge 3: CI/CD Integration

Create a GitHub Actions workflow that:

1. Builds a Docker image
2. Pushes to registry
3. Updates Kubernetes deployment
4. Waits for rollout to complete

---

## 📋 Quick Reference

### Ansible Commands

```bash
# Run playbook
ansible-playbook -i inventory playbook.yml

# Check mode (dry run)
ansible-playbook playbook.yml --check

# Verbose
ansible-playbook playbook.yml -vvv

# With vault
ansible-playbook playbook.yml --ask-vault-pass

# Limit hosts
ansible-playbook playbook.yml --limit webservers
```

### kubectl Commands

```bash
# Get resources
kubectl get pods/deployments/services/all

# Describe
kubectl describe pod <name>

# Logs
kubectl logs <pod-name> -f

# Execute
kubectl exec -it <pod-name> -- /bin/sh

# Apply/Delete
kubectl apply -f manifest.yaml
kubectl delete -f manifest.yaml

# Scale
kubectl scale deployment <name> --replicas=N

# Rollout
kubectl rollout status/history/undo deployment/<name>
```

---

## Next: Puppet & Chef Overview

👉 [Puppet and Chef Overview](./04-puppet-chef-overview.md)
