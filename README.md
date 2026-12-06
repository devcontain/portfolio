
# DevContain – Developer Portfolio

**Understanding technology. Building solutions.**

DevContain is my personal developer portfolio, built with Angular and TypeScript. It represents my transition from industrial mechatronics and technical maintenance into software development.

Beyond presenting my projects, this portfolio provides insight into my technical background, development process and continuous learning.

**Live website:** [devcontain.de](https://devcontain.de/)

---

## About the Project

My professional background in mechatronics has shaped the way I approach technical challenges: understanding systems, identifying problems and developing reliable solutions.

DevContain extends this approach into software development. The portfolio is not intended to be a static collection of projects, but an evolving platform that reflects my technical progress and growing understanding of modern software systems.

## Features

- Responsive, component-based Angular application
- Bilingual interface (English and German)
- Persistent language preferences
- Interactive project presentation
- GitHub repository and live demo integration
- Contact form with input validation
- Live development activity dashboard
- Dynamic development statistics and history

## Technology Stack

| Technology | Purpose |
|---|---|
| Angular | Application framework |
| TypeScript | Application logic and type safety |
| SCSS | Styling and responsive design |
| HTML5 | Application structure |
| RxJS | Reactive state management |
| Angular Signals | Reactive UI updates |
| REST / JSON | External data integration |
| Git & GitHub | Version control |
| ALL-INKL | Production hosting |

## DevNext Integration

One of the distinctive features of this portfolio is the integration of **DevNext**, my development activity tracking system.

Rather than relying solely on GitHub contributions, DevNext records actual development sessions and provides insight into the time invested in individual projects.

The integrated dashboard displays:

- Current and latest development projects
- Development session status
- Recorded development time
- Git commit statistics
- Cumulative development history
- Project activity across multiple repositories

Development activity is recorded independently of Git commits, allowing development time and version control activity to be evaluated separately.

### Data Flow

```text
Local Development Environment
             |
       PowerShell CLI
             |
     DevNext Activity Manager
      Ubuntu / Docker / Node.js
             |
       Public JSON API
             |
      Angular Portfolio
```

The Angular application retrieves updated development data through a public JSON endpoint.

DevNext is maintained as a separate project and runs on independently managed server infrastructure.

## Featured Projects

My projects reflect my growth as a developer, with each project bringing new challenges and opportunities to learn.

| Project | Focus |
|---|---|
| JOIN | Angular, TypeScript, task management |
| El Pollo Loco | JavaScript, game development, object-oriented programming |
| Glück Selbermachen | Angular, web application development |
| DevNext | Development tracking, backend services, infrastructure and automation |

## Development Principles

My approach to software development is based on the following principles:

- Understand the system before implementing a solution.
- Identify the cause of a problem rather than treating its symptoms.
- Keep implementations structured and maintainable.
- Avoid unnecessary complexity.
- Learn new technologies through practical implementation.
- Consider application security and infrastructure beyond the user interface.
- Continuously evaluate and improve existing solutions.

## Local Development

### Requirements

- Node.js
- npm
- Angular CLI

### Installation

```bash
git clone https://github.com/devcontain/portfolio.git
cd portfolio
npm ci
```

### Development Server

```bash
ng serve
```

The application is available at:

http://localhost:4200

### Production Build

```bash
ng build
```

## Project Status

**Active development**

DevContain is continuously maintained and expanded alongside my other software projects. Improvements in architecture, usability, responsive design and technical integrations are part of its ongoing development.

Development activity is publicly visible through the integrated DevNext dashboard.

## Author

**Sebastian Peters**

Frontend Developer | Mechatronics Technician

Hannover, Germany

My interests extend beyond frontend development into backend systems, server infrastructure, containerization, automation and application security.

- Portfolio: [devcontain.de](https://devcontain.de/)
- GitHub: [github.com/devcontain](https://github.com/devcontain)
- Contact: contact@devcontain.de

---

**Technology changes. The ability to understand systems, solve problems and continuously learn remains.**
