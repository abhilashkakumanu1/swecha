# Puppet and Chef Overview

> 🎯 **Learning Objectives**:
>
> - Understand Puppet and Chef architectures
> - Compare different configuration management tools
> - Know when to use which tool

---

## Configuration Management Landscape

```
Configuration Management Tools (2024)
┌────────────────────────────────────────────────────────────────────────────┐
│                                                                            │
│                              ┌─────────┐                                   │
│                              │ Ansible │  Simple, Agentless               │
│  Popularity                  │   🥇    │  SSH-based, YAML                  │
│      ▲                       └─────────┘                                   │
│      │                                                                     │
│      │   ┌─────────┐                                                       │
│      │   │ Puppet  │  Enterprise, Mature                                  │
│      │   │   🥈    │  Agent-based, DSL                                    │
│      │   └─────────┘                                                       │
│      │                  ┌─────────┐                                        │
│      │                  │  Chef   │  Powerful, Complex                    │
│      │                  │   🥉    │  Agent-based, Ruby                    │
│      │                  └─────────┘                                        │
│      │                               ┌─────────┐                           │
│      │                               │  Salt   │  Fast, Flexible          │
│      │                               │         │  Agent or Agentless      │
│      │                               └─────────┘                           │
│      └───────────────────────────────────────────────────────▶             │
│                              Complexity                                    │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Puppet

### What is Puppet?

Puppet is an **infrastructure as code** tool that uses a declarative language to define system state.

- Founded: 2005 (oldest modern config management)
- Language: Puppet DSL (Domain Specific Language)
- Architecture: Agent-based (pull model)
- Primary Use: Large enterprise environments

### Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PUPPET ARCHITECTURE                               │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        Puppet Server                                 │   │
│  │  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐        │   │
│  │  │   Manifests    │  │    Modules     │  │     Hiera      │        │   │
│  │  │   (.pp files)  │  │  (reusable)    │  │  (data lookup) │        │   │
│  │  └────────────────┘  └────────────────┘  └────────────────┘        │   │
│  │                              │                                       │   │
│  │                    ┌─────────▼─────────┐                            │   │
│  │                    │     Catalog       │                            │   │
│  │                    │   (compiled)      │                            │   │
│  │                    └─────────┬─────────┘                            │   │
│  └──────────────────────────────┼──────────────────────────────────────┘   │
│                                 │                                          │
│             ┌───────────────────┼───────────────────┐                      │
│             │                   │                   │                      │
│             ▼                   ▼                   ▼                      │
│  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐           │
│  │   Puppet Agent   │ │   Puppet Agent   │ │   Puppet Agent   │           │
│  │     (Node 1)     │ │     (Node 2)     │ │     (Node 3)     │           │
│  │                  │ │                  │ │                  │           │
│  │  Runs every      │ │  Pulls catalog   │ │  Applies config  │           │
│  │  30 min (default)│ │  from server     │ │  Reports status  │           │
│  └──────────────────┘ └──────────────────┘ └──────────────────┘           │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

### Puppet DSL

```puppet
# site.pp - Main manifest

# Node definition
node 'webserver.example.com' {
  include apache
  include php

  class { 'mysql':
    root_password => 'supersecret',
  }
}

# Class definition
class apache {
  package { 'apache2':
    ensure => installed,
  }

  service { 'apache2':
    ensure => running,
    enable => true,
    require => Package['apache2'],
  }

  file { '/var/www/html/index.html':
    ensure  => file,
    content => '<h1>Hello from Puppet!</h1>',
    owner   => 'www-data',
    group   => 'www-data',
    mode    => '0644',
    require => Package['apache2'],
  }
}
```

### Resource Types

```puppet
# Package
package { 'nginx':
  ensure => installed,    # or 'latest', 'absent', version
}

# Service
service { 'nginx':
  ensure => running,
  enable => true,
}

# File
file { '/etc/nginx/nginx.conf':
  ensure  => file,
  source  => 'puppet:///modules/nginx/nginx.conf',
  owner   => 'root',
  mode    => '0644',
  notify  => Service['nginx'],  # Trigger restart
}

# User
user { 'deploy':
  ensure     => present,
  uid        => 1001,
  gid        => 'deploy',
  home       => '/home/deploy',
  shell      => '/bin/bash',
  managehome => true,
}

# Exec (run commands)
exec { 'apt-update':
  command => '/usr/bin/apt-get update',
  onlyif  => '/usr/bin/test -z "$(find /var/cache/apt -mmin -60)"',
}
```

### Modules Structure

```
modules/
└── nginx/
    ├── manifests/
    │   ├── init.pp       # Main class (nginx)
    │   ├── config.pp     # nginx::config
    │   └── service.pp    # nginx::service
    ├── files/
    │   └── nginx.conf
    ├── templates/
    │   └── vhost.conf.epp
    ├── data/
    │   └── common.yaml
    └── metadata.json
```

### When to Use Puppet

✅ **Good For**:

- Large enterprises with compliance requirements
- Windows and Linux mixed environments
- Organizations with dedicated infrastructure teams
- Long-term, stable infrastructure

❌ **Not Ideal For**:

- Small teams or startups
- Quick, ad-hoc changes
- Cloud-native, ephemeral infrastructure

---

## Chef

### What is Chef?

Chef is a configuration management tool that uses **Ruby** to define infrastructure as code.

- Founded: 2008
- Language: Ruby DSL
- Architecture: Agent-based (pull model)
- Primary Use: Complex environments, custom automation

### Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            CHEF ARCHITECTURE                                │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                         Chef Server                                  │   │
│  │  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐        │   │
│  │  │   Cookbooks    │  │  Data Bags     │  │  Environments  │        │   │
│  │  │   (code)       │  │  (data)        │  │  (stages)      │        │   │
│  │  └────────────────┘  └────────────────┘  └────────────────┘        │   │
│  │  ┌────────────────┐  ┌────────────────┐                            │   │
│  │  │     Roles      │  │     Nodes      │                            │   │
│  │  │  (groupings)   │  │  (registered)  │                            │   │
│  │  └────────────────┘  └────────────────┘                            │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                 │                                          │
│         ┌───────────────────────┼───────────────────────┐                  │
│         │                       │                       │                  │
│         ▼                       ▼                       ▼                  │
│  ┌──────────────────┐   ┌──────────────────┐   ┌──────────────────┐       │
│  │   Chef Client    │   │   Chef Client    │   │   Chef Client    │       │
│  │     (Node 1)     │   │     (Node 2)     │   │     (Node 3)     │       │
│  └──────────────────┘   └──────────────────┘   └──────────────────┘       │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────┐     │
│  │                     Chef Workstation                              │     │
│  │  Developer uses 'knife' CLI to upload cookbooks to server         │     │
│  └──────────────────────────────────────────────────────────────────┘     │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘
```

### Chef DSL (Ruby)

```ruby
# recipes/default.rb

# Update package cache
apt_update 'update' do
  frequency 86400
  action :periodic
end

# Install packages
package %w(nginx git curl) do
  action :install
end

# Create user
user 'deploy' do
  uid 1001
  home '/home/deploy'
  shell '/bin/bash'
  manage_home true
end

# Create directory
directory '/var/www/myapp' do
  owner 'deploy'
  group 'deploy'
  mode '0755'
  recursive true
end

# Template
template '/etc/nginx/sites-available/myapp' do
  source 'nginx-site.erb'
  owner 'root'
  mode '0644'
  variables(
    server_name: node['myapp']['server_name'],
    port: node['myapp']['port']
  )
  notifies :reload, 'service[nginx]'
end

# Enable site
link '/etc/nginx/sites-enabled/myapp' do
  to '/etc/nginx/sites-available/myapp'
end

# Service
service 'nginx' do
  action [:enable, :start]
end

# Execute command
execute 'deploy-app' do
  command 'git pull origin main && npm install'
  cwd '/var/www/myapp'
  user 'deploy'
  only_if { ::File.exist?('/var/www/myapp/.git') }
end
```

### Cookbook Structure

```
cookbooks/
└── myapp/
    ├── recipes/
    │   ├── default.rb    # Main recipe
    │   ├── install.rb
    │   └── configure.rb
    ├── templates/
    │   └── nginx-site.erb
    ├── files/
    │   └── app.conf
    ├── attributes/
    │   └── default.rb    # Default attributes
    ├── libraries/
    │   └── helpers.rb    # Custom Ruby
    ├── resources/
    │   └── custom.rb     # Custom resources
    └── metadata.rb       # Cookbook metadata
```

### Attributes

```ruby
# attributes/default.rb
default['myapp']['port'] = 3000
default['myapp']['server_name'] = 'localhost'
default['myapp']['environment'] = 'production'
```

### When to Use Chef

✅ **Good For**:

- Organizations with Ruby expertise
- Complex, custom automation needs
- Infrastructure that requires extensive testing
- Teams that want full programming power

❌ **Not Ideal For**:

- Teams without Ruby knowledge
- Simple infrastructure needs
- Quick deployment cycles

---

## Tool Comparison

### Feature Comparison

| Feature             | Ansible   | Puppet     | Chef     | Salt            |
| ------------------- | --------- | ---------- | -------- | --------------- |
| **Language**        | YAML      | Puppet DSL | Ruby     | YAML/Python     |
| **Architecture**    | Agentless | Agent      | Agent    | Agent/Agentless |
| **Push/Pull**       | Push      | Pull       | Pull     | Both            |
| **Learning Curve**  | Easy      | Medium     | Hard     | Medium          |
| **Windows Support** | Good      | Excellent  | Good     | Good            |
| **Community**       | Large     | Large      | Medium   | Medium          |
| **Enterprise**      | Red Hat   | Perforce   | Progress | VMware          |

### When to Use What

```
Decision Tree:
┌─────────────────────────────────────────────────────────────────┐
│                      Choosing a Tool                             │
│                                                                  │
│  ┌─────────────────────────────────┐                            │
│  │ Need simplicity + no agents?    │                            │
│  │            YES ──────────────────────▶ ANSIBLE               │
│  │             │                    │                            │
│  │            NO                    │                            │
│  └──────────────┼───────────────────┘                            │
│                 ▼                                                │
│  ┌─────────────────────────────────┐                            │
│  │ Large enterprise + compliance?  │                            │
│  │            YES ──────────────────────▶ PUPPET                │
│  │             │                    │                            │
│  │            NO                    │                            │
│  └──────────────┼───────────────────┘                            │
│                 ▼                                                │
│  ┌─────────────────────────────────┐                            │
│  │ Ruby expertise + complex needs? │                            │
│  │            YES ──────────────────────▶ CHEF                  │
│  │             │                    │                            │
│  │            NO                    │                            │
│  └──────────────┼───────────────────┘                            │
│                 ▼                                                │
│  ┌─────────────────────────────────┐                            │
│  │ Speed critical + event-driven?  │                            │
│  │            YES ──────────────────────▶ SALT                  │
│  └─────────────────────────────────┘                            │
│                                                                  │
│  Default recommendation: ANSIBLE (simple, powerful, popular)    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Code Comparison

#### Install Nginx + Create File

**Ansible**:

```yaml
- name: Install and configure nginx
  hosts: webservers
  become: yes
  tasks:
    - name: Install nginx
      apt:
        name: nginx
        state: present

    - name: Create index
      copy:
        content: "Hello World"
        dest: /var/www/html/index.html
```

**Puppet**:

```puppet
class nginx {
  package { 'nginx':
    ensure => installed,
  }

  file { '/var/www/html/index.html':
    ensure  => file,
    content => 'Hello World',
    require => Package['nginx'],
  }
}
```

**Chef**:

```ruby
package 'nginx' do
  action :install
end

file '/var/www/html/index.html' do
  content 'Hello World'
end
```

**Salt**:

```yaml
nginx: pkg.installed

/var/www/html/index.html:
  file.managed:
    - contents: "Hello World"
    - require:
        - pkg: nginx
```

---

## Industry Trends

### Current State (2024)

```
Industry Usage (Enterprise):
┌──────────────────────────────────────────────────────────────────┐
│                                                                  │
│  Ansible      ████████████████████████████████████  ~60%        │
│  Puppet       ██████████████████                    ~30%        │
│  Chef         ████████                              ~15%        │
│  Salt         ████                                  ~8%         │
│  Terraform*   ███████████████████████████           ~45%        │
│                                                                  │
│  * Terraform is for provisioning, not config management         │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### Modern Approach

```
Traditional vs Modern:

Traditional:
┌─────────────────────────────────────────────────────────────────┐
│  VMs ──▶ Config Management (Puppet/Chef/Ansible) ──▶ Apps      │
└─────────────────────────────────────────────────────────────────┘

Modern (Cloud-Native):
┌─────────────────────────────────────────────────────────────────┐
│  Containers ──▶ Kubernetes ──▶ GitOps (ArgoCD/Flux)            │
│       │                                                         │
│       └──▶ Dockerfile (config inside image)                    │
│                                                                  │
│  Infrastructure ──▶ Terraform/Pulumi ──▶ Ansible (bootstrap)   │
└─────────────────────────────────────────────────────────────────┘
```

### Recommendations

**Learn in this order**:

1. **Ansible** - Most versatile, easiest to learn
2. **Terraform** - For cloud infrastructure provisioning
3. **Kubernetes** - For container orchestration
4. **Puppet/Chef** - If enterprise job requires it

---

## Summary

| Tool        | Best For                      | Learn If             |
| ----------- | ----------------------------- | -------------------- |
| **Ansible** | Quick setup, ad-hoc, any size | You want versatility |
| **Puppet**  | Large enterprise, compliance  | Job requires it      |
| **Chef**    | Complex Ruby environments     | You know Ruby        |
| **Salt**    | Event-driven, speed critical  | You need real-time   |

### Key Takeaways

1. **All tools solve the same problem** - automating configuration
2. **Ansible dominates** for new projects (simplicity wins)
3. **Puppet/Chef** still strong in enterprises with existing investment
4. **Modern trend**: Containers reduce config management needs
5. **Pick one and master it** - concepts transfer between tools

---

## 🏁 Unit 5 Complete!

You've learned:

- ✅ Configuration management concepts
- ✅ Ansible (playbooks, roles, vault)
- ✅ Kubernetes basics
- ✅ Puppet and Chef overview
- ✅ When to use which tool

---

## 📚 Resources

### Puppet

- [Puppet Documentation](https://puppet.com/docs/)
- [Puppet Forge](https://forge.puppet.com/) - Modules
- [Learn Puppet](https://learn.puppet.com/)

### Chef

- [Chef Documentation](https://docs.chef.io/)
- [Chef Supermarket](https://supermarket.chef.io/) - Cookbooks
- [Learn Chef](https://learn.chef.io/)

### Comparison

- [Ansible vs Puppet vs Chef](https://www.redhat.com/en/topics/automation/ansible-vs-puppet-vs-chef)
- [State of DevOps Report](https://puppet.com/resources/state-of-devops-report)
