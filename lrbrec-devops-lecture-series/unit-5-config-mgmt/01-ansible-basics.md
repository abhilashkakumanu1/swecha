# Ansible Basics

> 🎯 **Learning Objectives**:
>
> - Understand configuration management and IaC
> - Write Ansible playbooks and roles
> - Use Ansible for server provisioning
> - Manage secrets with Ansible Vault

---

## What is Configuration Management?

Configuration Management is the practice of **automating and standardizing** the setup and maintenance of servers.

### The Problem

```
Manual Server Setup:
┌─────────────────────────────────────────────────────────────────────────┐
│  Admin: "Let me setup this new server..."                               │
│                                                                          │
│  $ apt update                                                           │
│  $ apt install nginx                                                    │
│  $ nano /etc/nginx/nginx.conf   # Copy-paste from somewhere           │
│  $ systemctl start nginx                                               │
│  $ apt install nodejs           # Wait, which version?                 │
│  $ ...                                                                  │
│                                                                          │
│  2 hours later...                                                       │
│  "Done! Now let me do this for the other 49 servers..."  😱            │
└─────────────────────────────────────────────────────────────────────────┘
```

### The Solution: Configuration Management

```
With Ansible:
┌─────────────────────────────────────────────────────────────────────────┐
│  $ ansible-playbook -i inventory setup.yml                             │
│                                                                          │
│  PLAY [Setup web servers] ********                                     │
│  TASK [Install nginx] *********** ok                                   │
│  TASK [Configure nginx] ********* ok                                   │
│  TASK [Install Node.js] ********* ok                                   │
│  TASK [Deploy application] ****** ok                                   │
│                                                                          │
│  PLAY RECAP *************************************************************│
│  web1: ok=4    changed=4                                               │
│  web2: ok=4    changed=4                                               │
│  ... (48 more servers)                                                  │
│                                                                          │
│  5 minutes later: "All 50 servers configured identically!" 🎉          │
└─────────────────────────────────────────────────────────────────────────┘
```

### Benefits

| Manual               | Config Management  |
| -------------------- | ------------------ |
| Time-consuming       | Fast               |
| Error-prone          | Consistent         |
| Hard to replicate    | Reproducible       |
| No audit trail       | Version controlled |
| "Works on my server" | Works everywhere   |

---

## Why Ansible?

| Feature             | Ansible                              |
| ------------------- | ------------------------------------ |
| **Agentless**       | No software needed on target servers |
| **SSH-based**       | Uses existing SSH infrastructure     |
| **YAML**            | Easy to read and write               |
| **Idempotent**      | Run multiple times, same result      |
| **Push-based**      | You control when changes happen      |
| **Large community** | Thousands of modules available       |

### Ansible vs Others

| Tool          | Model           | Language   | Learning Curve |
| ------------- | --------------- | ---------- | -------------- |
| **Ansible**   | Push, Agentless | YAML       | Easy           |
| **Puppet**    | Pull, Agent     | Puppet DSL | Medium         |
| **Chef**      | Pull, Agent     | Ruby       | Hard           |
| **SaltStack** | Both            | YAML       | Medium         |

---

## Ansible Architecture

```
┌─────────────────┐
│  Control Node   │  (Your laptop/CI server)
│                 │
│  ┌───────────┐  │     SSH
│  │ Inventory │──┼──────────────────┐
│  │ Playbooks │  │                  │
│  │ Roles     │  │         ┌────────▼────────┐
│  └───────────┘  │         │  Managed Node 1 │
└─────────────────┘         │  (web server)   │
         │                  └─────────────────┘
         │                           │
         │ SSH              ┌────────▼────────┐
         └──────────────────│  Managed Node 2 │
                            │  (db server)    │
                            └─────────────────┘
```

### Key Concepts

| Concept          | Description                                |
| ---------------- | ------------------------------------------ |
| **Control Node** | Machine where Ansible runs                 |
| **Managed Node** | Target servers being configured            |
| **Inventory**    | List of managed nodes                      |
| **Playbook**     | YAML file defining what to do              |
| **Task**         | Single action (install package, copy file) |
| **Module**       | Unit of code (apt, yum, copy, template)    |
| **Role**         | Reusable collection of tasks               |

---

## Installation

### macOS

```bash
brew install ansible
```

### Ubuntu/Debian

```bash
sudo apt update
sudo apt install ansible
```

### pip (Any OS)

```bash
pip install ansible
```

### Verify

```bash
ansible --version
```

### Killercoda (No Install!)

https://killercoda.com/playgrounds/scenario/ubuntu

```bash
apt update && apt install -y ansible
```

---

## Inventory

The inventory defines **which hosts** to manage.

### Simple Inventory (hosts.ini)

```ini
# hosts.ini

# Single hosts
web1.example.com
web2.example.com

# Groups
[webservers]
web1.example.com
web2.example.com

[databases]
db1.example.com
db2.example.com

# Group of groups
[production:children]
webservers
databases

# Variables for a group
[webservers:vars]
http_port=80
```

### YAML Inventory (hosts.yml)

```yaml
# hosts.yml
all:
  children:
    webservers:
      hosts:
        web1.example.com:
          http_port: 80
        web2.example.com:
          http_port: 8080
      vars:
        ansible_user: ubuntu

    databases:
      hosts:
        db1.example.com:
        db2.example.com:
```

### Local Testing

```ini
# For testing locally
localhost ansible_connection=local
```

---

## Ad-hoc Commands

Quick one-off commands without playbooks.

```bash
# Ping all hosts
ansible all -i hosts.ini -m ping

# Run command on webservers
ansible webservers -i hosts.ini -m shell -a "uptime"

# Install package
ansible webservers -i hosts.ini -m apt -a "name=nginx state=present" --become

# Copy file
ansible webservers -i hosts.ini -m copy -a "src=app.conf dest=/etc/app.conf"

# Check facts (system info)
ansible web1.example.com -i hosts.ini -m setup
```

---

## Playbooks

Playbooks are **YAML files** that define the desired state.

### Basic Playbook

```yaml
# playbook.yml
---
- name: Setup web server
  hosts: webservers
  become: yes # Run as root

  vars:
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

    - name: Start nginx
      service:
        name: nginx
        state: started
        enabled: yes

    - name: Copy nginx config
      template:
        src: templates/nginx.conf.j2
        dest: /etc/nginx/nginx.conf
      notify: Restart nginx

  handlers:
    - name: Restart nginx
      service:
        name: nginx
        state: restarted
```

### Running Playbooks

```bash
# Run playbook
ansible-playbook -i hosts.ini playbook.yml

# Dry run (check mode)
ansible-playbook -i hosts.ini playbook.yml --check

# Verbose output
ansible-playbook -i hosts.ini playbook.yml -v
ansible-playbook -i hosts.ini playbook.yml -vvv  # More verbose

# Limit to specific hosts
ansible-playbook -i hosts.ini playbook.yml --limit web1.example.com

# Start at specific task
ansible-playbook -i hosts.ini playbook.yml --start-at-task "Install nginx"
```

---

## Common Modules

### Package Management

```yaml
# apt (Debian/Ubuntu)
- name: Install packages
  apt:
    name:
      - nginx
      - nodejs
      - npm
    state: present
    update_cache: yes

# yum (RHEL/CentOS)
- name: Install packages
  yum:
    name: httpd
    state: present

# pip
- name: Install Python packages
  pip:
    name: flask
    state: present
```

### Files and Directories

```yaml
# Copy file
- name: Copy config
  copy:
    src: files/app.conf
    dest: /etc/app/app.conf
    owner: root
    group: root
    mode: "0644"

# Template (with variables)
- name: Configure nginx
  template:
    src: templates/nginx.conf.j2
    dest: /etc/nginx/nginx.conf

# Create directory
- name: Create app directory
  file:
    path: /opt/myapp
    state: directory
    mode: "0755"

# Create symlink
- name: Create symlink
  file:
    src: /opt/myapp/current
    dest: /var/www/app
    state: link
```

### Services

```yaml
- name: Ensure nginx is running
  service:
    name: nginx
    state: started
    enabled: yes

# Or with systemd
- name: Restart app
  systemd:
    name: myapp
    state: restarted
    daemon_reload: yes
```

### Commands

```yaml
# Run command
- name: Run migration
  command: npm run migrate
  args:
    chdir: /opt/myapp

# Run shell command (supports pipes, etc.)
- name: Check disk space
  shell: df -h | grep /dev/sda
  register: disk_space

- name: Show disk space
  debug:
    var: disk_space.stdout
```

### Git

```yaml
- name: Clone repository
  git:
    repo: https://github.com/user/app.git
    dest: /opt/myapp
    version: main
```

### Docker

```yaml
- name: Start container
  docker_container:
    name: myapp
    image: myapp:latest
    ports:
      - "3000:3000"
    state: started
```

---

## Variables and Facts

### Defining Variables

```yaml
# In playbook
- hosts: webservers
  vars:
    http_port: 80
    app_name: myapp

# In separate file (vars/main.yml)
- hosts: webservers
  vars_files:
    - vars/main.yml

# In inventory
[webservers:vars]
http_port=80

# On command line
ansible-playbook playbook.yml -e "http_port=8080"
```

### Using Variables

```yaml
- name: Start app on port {{ http_port }}
  shell: node app.js --port {{ http_port }}

- name: Copy config
  template:
    src: app.conf.j2
    dest: "/etc/{{ app_name }}/config.conf"
```

### Facts (System Info)

```yaml
- name: Show OS
  debug:
    msg: "OS is {{ ansible_distribution }} {{ ansible_distribution_version }}"

- name: Show IP
  debug:
    msg: "IP is {{ ansible_default_ipv4.address }}"

# Conditional based on facts
- name: Install on Ubuntu only
  apt:
    name: nginx
  when: ansible_distribution == "Ubuntu"
```

---

## Templates (Jinja2)

Templates use Jinja2 syntax for dynamic configuration.

### Template Example

```jinja
{# templates/nginx.conf.j2 #}
server {
    listen {{ http_port }};
    server_name {{ server_name }};

    location / {
        proxy_pass http://127.0.0.1:{{ app_port }};
    }

{% if ssl_enabled %}
    listen 443 ssl;
    ssl_certificate /etc/ssl/{{ domain }}.crt;
{% endif %}

{% for backend in backends %}
    upstream backend_{{ loop.index }} {
        server {{ backend.host }}:{{ backend.port }};
    }
{% endfor %}
}
```

### Using Templates

```yaml
- name: Configure nginx
  template:
    src: templates/nginx.conf.j2
    dest: /etc/nginx/sites-available/myapp
  vars:
    http_port: 80
    server_name: example.com
    app_port: 3000
    ssl_enabled: true
    domain: example.com
    backends:
      - { host: "10.0.0.1", port: 3001 }
      - { host: "10.0.0.2", port: 3002 }
```

---

## Ansible Vault

Encrypt sensitive data like passwords and API keys.

### Create Encrypted File

```bash
# Create new encrypted file
ansible-vault create secrets.yml

# Encrypt existing file
ansible-vault encrypt vars/secrets.yml

# Edit encrypted file
ansible-vault edit secrets.yml

# View encrypted file
ansible-vault view secrets.yml

# Decrypt file
ansible-vault decrypt secrets.yml
```

### Using Encrypted Variables

```yaml
# secrets.yml (encrypted)
db_password: supersecret
api_key: abc123xyz

# playbook.yml
- hosts: webservers
  vars_files:
    - secrets.yml

  tasks:
    - name: Configure database
      template:
        src: db.conf.j2
        dest: /etc/myapp/db.conf
      vars:
        password: "{{ db_password }}"
```

### Running with Vault

```bash
# Prompt for password
ansible-playbook playbook.yml --ask-vault-pass

# Use password file
ansible-playbook playbook.yml --vault-password-file ~/.vault_pass

# Environment variable
export ANSIBLE_VAULT_PASSWORD_FILE=~/.vault_pass
ansible-playbook playbook.yml
```

---

## Roles (Reusable Structure)

Roles organize playbooks into reusable components.

### Role Structure

```
roles/
└── webserver/
    ├── tasks/
    │   └── main.yml        # Main tasks
    ├── handlers/
    │   └── main.yml        # Handlers
    ├── templates/
    │   └── nginx.conf.j2   # Templates
    ├── files/
    │   └── app.conf        # Static files
    ├── vars/
    │   └── main.yml        # Variables
    ├── defaults/
    │   └── main.yml        # Default variables
    └── meta/
        └── main.yml        # Role metadata
```

### Creating a Role

```bash
# Create role structure
ansible-galaxy init roles/webserver
```

```yaml
# roles/webserver/tasks/main.yml
---
- name: Install nginx
  apt:
    name: nginx
    state: present

- name: Configure nginx
  template:
    src: nginx.conf.j2
    dest: /etc/nginx/nginx.conf
  notify: Restart nginx

- name: Start nginx
  service:
    name: nginx
    state: started
```

```yaml
# roles/webserver/handlers/main.yml
---
- name: Restart nginx
  service:
    name: nginx
    state: restarted
```

```yaml
# roles/webserver/defaults/main.yml
---
nginx_port: 80
nginx_worker_processes: auto
```

### Using Roles

```yaml
# playbook.yml
---
- hosts: webservers
  become: yes
  roles:
    - webserver
    - nodejs
    - deploy
```

---

## 🔧 Demo: Deploy a Web Application

### Project Structure

```
ansible-demo/
├── inventory/
│   └── hosts.yml
├── roles/
│   ├── common/
│   ├── nodejs/
│   └── app/
├── group_vars/
│   └── all.yml
├── templates/
│   └── app.service.j2
└── site.yml
```

### Main Playbook

```yaml
# site.yml
---
- name: Deploy application
  hosts: webservers
  become: yes

  roles:
    - common
    - nodejs
    - app

  vars:
    app_name: myapp
    app_port: 3000
    app_repo: https://github.com/user/myapp.git
    app_version: main
```

### Common Role

```yaml
# roles/common/tasks/main.yml
---
- name: Update apt cache
  apt:
    update_cache: yes
    cache_valid_time: 3600

- name: Install common packages
  apt:
    name:
      - git
      - curl
      - htop
    state: present
```

### Node.js Role

```yaml
# roles/nodejs/tasks/main.yml
---
- name: Add NodeSource repository
  shell: curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  args:
    creates: /etc/apt/sources.list.d/nodesource.list

- name: Install Node.js
  apt:
    name: nodejs
    state: present
```

### App Role

```yaml
# roles/app/tasks/main.yml
---
- name: Create app user
  user:
    name: "{{ app_name }}"
    system: yes
    shell: /bin/bash

- name: Create app directory
  file:
    path: "/opt/{{ app_name }}"
    state: directory
    owner: "{{ app_name }}"

- name: Clone application
  git:
    repo: "{{ app_repo }}"
    dest: "/opt/{{ app_name }}"
    version: "{{ app_version }}"
  become_user: "{{ app_name }}"
  notify: Restart app

- name: Install dependencies
  npm:
    path: "/opt/{{ app_name }}"
  become_user: "{{ app_name }}"

- name: Create systemd service
  template:
    src: app.service.j2
    dest: "/etc/systemd/system/{{ app_name }}.service"
  notify:
    - Reload systemd
    - Restart app

- name: Start app
  service:
    name: "{{ app_name }}"
    state: started
    enabled: yes
```

```jinja
{# templates/app.service.j2 #}
[Unit]
Description={{ app_name }}
After=network.target

[Service]
Type=simple
User={{ app_name }}
WorkingDirectory=/opt/{{ app_name }}
ExecStart=/usr/bin/node index.js
Restart=on-failure
Environment=PORT={{ app_port }}

[Install]
WantedBy=multi-user.target
```

---

## 🏋️ Exercises

### Exercise 1: First Playbook

Write a playbook that:

1. Updates package cache
2. Installs nginx and git
3. Creates a file /var/www/html/index.html with "Hello Ansible!"

### Exercise 2: Multi-Server Setup

Create inventory with two groups (web, db) and:

1. Install nginx on web servers
2. Install PostgreSQL on db servers
3. Use variables for configuration

### Exercise 3: Role Creation

Create a complete role for deploying a Node.js or Python app:

1. Create user and directories
2. Clone from git
3. Install dependencies
4. Configure systemd
5. Use handlers for restarts

---

## Next Steps

Now let's learn about Kubernetes for container orchestration:

👉 [Kubernetes Introduction](./02-kubernetes-intro.md)

---

## 📚 Resources

- [Ansible Documentation](https://docs.ansible.com/)
- [Ansible Galaxy](https://galaxy.ansible.com/) - Community roles
- [Ansible Best Practices](https://docs.ansible.com/ansible/latest/tips_tricks/ansible_tips_tricks.html)
- [Ansible for DevOps Book](https://www.ansiblefordevops.com/)
- [KodeKloud Ansible Course](https://kodekloud.com/courses/ansible-for-absolute-beginners/)
