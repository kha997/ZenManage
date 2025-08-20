```markdown
# ZenManage

ZenManage is a comprehensive project management web application specifically designed for construction and design companies. It facilitates efficient management of four core business modules: Design, Construction, Quality Control, and Sales through a robust role-based permission system supporting three user levels: Superadmin, Admin, and User.

## Overview

### Architecture and Technologies

ZenManage is built on a modern web application stack. The frontend is developed using ReactJS and Vite as the dev server, while the backend is implemented using Express.js. A MongoDB database is utilized for data storage, with Mongoose as the Object Data Modeling (ODM) library. The application is structured into two main parts:
1. **Frontend** (located in `client/`):
    - Utilizes ReactJS with Tailwind CSS and shadcn-ui for the component library.
    - Client-side routing is managed using `react-router-dom`.
    - API requests to the server are encapsulated, and mock data is used during development.
    - Runs on port 5173.
2. **Backend** (located in `server/`):
    - Built with Express.js, providing REST API endpoints.
    - Employs JWT tokens for authentication and authorization.
    - Uses Mongoose for integrating with MongoDB.
    - Runs on port 3000.

Both parts can be run together using `concurrently` with a single start command.

### Project Structure

The project is organized into the following main directories:
- `client/`: Contains the ReactJS frontend code.
  - `src/pages/`: Page components for routing.
  - `src/components/`: Reusable UI components.
  - `src/api/`: Functions to handle API requests with appropriate mock data.
- `server/`: Contains the Express.js backend code.
  - `routes/`: Defines API endpoints.
  - `models/`: Mongoose schemas.
  - `services/`: Business logic and service classes.
  - `scripts/` and `seeders/`: Scripts for database seeding and setup.

## Features

ZenManage includes a wide array of capabilities designed to streamline project management:
- **User Roles & Permissions**:
  - **Superadmin**: Full system access, user management, and settings configuration.
  - **Admin**: Project and financial management, comprehensive dashboard, and team oversight.
  - **User**: Personal task management and interaction with assigned projects.
- **Core Modules**:
  - **Design**: Custom workflows, task assignments, and deliverable tracking.
  - **Construction**: Site-specific tasks, progress monitoring, and quality checkpoints.
  - **Quality Control**: Inspection processes, compliance checks, and assurance workflows.
  - **Sales**: Sales opportunities tracking, client relationship management.
- **Dashboard Experience**:
  - User-specific dashboards with task lists, progress indicators, and alerts.
  - Admin dashboards with project health visuals and recommendations.
- **Project Management**:
  - Step-by-step project creation with templates and team assignments.
  - Gantt chart visualizations and status tracking.
- **Task Management**:
  - Kanban board interface, detailed task modals, and drag-and-drop updates.
- **Payment and File Management**:
  - Payment milestone tracking, invoicing, and reminders.
  - Document interface with file previews, version control, and search functionality.
- **Notifications and Mobile Experience**:
  - Real-time updates, email digests, and mobile-friendly interfaces.
  - Offline capabilities and camera integration for job site documentation.

## Getting Started

### Requirements

To run ZenManage, ensure the following are installed on your computer:
- Node.js (>= 14.x)
- npm (Node Package Manager)

### Quickstart

Follow the steps below to set up and run ZenManage:
1. Clone the repository:
    ```sh
    git clone https://github.com/yourusername/zenmanage.git
    cd zenmanage
    ```
2. Install dependencies:
    ```sh
    npm install
    ```
3. Start the application:
    ```sh
    npm run start
    ```
This will concurrently start both frontend (on port 5173) and backend (on port 3000).

### License

The project is proprietary (not open source).

```
© 2024 Your Company Name. All rights reserved.
```
```# ZenManage
