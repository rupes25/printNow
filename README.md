# 🖨️ PrintNow – Online Printing Management Platform

## 📌 Project Overview

PrintNow is a full-stack web application designed to simplify and digitize traditional printing services by connecting users with local printing shops through a centralized platform.

The application enables students, professionals, and other customers to upload documents, explore printing shops, submit print requests, and track their order status without physically visiting a shop to submit documents.

PrintNow also provides shop owners with a dedicated interface to manage their shops, configure printing services and pricing, handle customer requests, and update order statuses.

The primary objective of PrintNow is to bridge the gap between customers and local printing businesses while reducing manual processes, waiting times, and communication overhead.

## 🚀 Key Features

### User Module

- Secure user registration and login.
- Browse available printing shops.
- View shop details, services, and pricing.
- Upload PDF documents for printing.
- Select printing services and submit print requests.
- Track printing request status.
- Receive order-related notifications.
- Manage user profile.
- Access protected user dashboards.

### Shop Owner Module

- Secure owner registration and authentication.
- Create and manage printing shops.
- Configure printing services and pricing.
- View incoming customer print requests.
- Accept or reject printing requests.
- Update printing order status.
- Manage customer orders through a dedicated dashboard.

### Authentication and Security

- JWT-based authentication.
- Role-based access control.
- Password encryption using BCrypt.
- Protected frontend and backend routes.
- Authentication using HTTP-only cookies.
- Stateless authentication architecture.
- Cross-Origin Resource Sharing (CORS) configuration.
- Separation of user and shop owner permissions.

### Printing Services

- PDF document printing.
- Black-and-white printing.
- Color printing.
- Certificate printing.
- Custom printing services.
- Shop-specific pricing management.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Client-side programming |
| CSS | User interface styling |
| Axios | API communication |
| React Router | Client-side routing |
| Java | Backend programming |
| Spring Boot | Backend application framework |
| Spring Security | Authentication and authorization |
| Spring Data JPA | Database operations |
| JWT | Secure authentication |
| BCrypt | Password hashing |
| REST APIs | Client-server communication |
| Git | Version control |
| GitHub | Source code management |
| Maven | Dependency and build management |

## 🏗️ Application Architecture

PrintNow follows a layered client-server architecture that separates presentation, business logic, security, and data access responsibilities.

    React Frontend
          |
          v
    REST API Layer
          |
          v
    Authentication & Authorization
          |
          v
    Controller Layer
          |
          v
    Service Layer
          |
          v
    Repository Layer
          |
          v
    Database

### Frontend Architecture

The frontend is built using React.js with reusable components, centralized authentication management, protected routes, and REST API integration.

### Backend Architecture

The backend is developed using Spring Boot and follows a layered architecture to improve maintainability, modularity, and separation of concerns.

- Controller Layer — Handles incoming HTTP requests and responses.
- Service Layer — Implements business logic and application workflows.
- Repository Layer — Manages database interactions.
- Entity Layer — Represents application data models.
- DTO Layer — Handles structured request and response data.
- Security Layer — Manages authentication, authorization, and JWT validation.

## 🔄 Application Workflow

1. A customer registers or logs into the application.
2. The customer explores available printing shops and their services.
3. The customer selects a shop and uploads the required document.
4. A printing request is submitted to the selected shop owner.
5. The shop owner reviews and accepts or rejects the request.
6. The shop owner processes the accepted printing request.
7. The customer tracks the order status through the application.
8. Once printing is completed, the customer can collect the printed documents from the shop.

## 🔐 Security Implementation

PrintNow uses JWT-based authentication integrated with Spring Security to secure application resources.

After successful authentication, a JWT is generated to identify the authenticated user. Protected API requests are validated before granting access to application resources.

Role-based authorization ensures that customers and shop owners can access only the functionalities associated with their respective roles.

Passwords are securely hashed using BCrypt before being stored in the database.

## 📂 Project Structure

    printNow/
    ├── frontend/
    │   ├── src/
    │   │   ├── api/
    │   │   ├── auth/
    │   │   ├── common/
    │   │   ├── components/
    │   │   └── App.jsx
    │   └── package.json
    │
    ├── backend/
    │   └── Spring Boot application
    │
    ├── .gitignore
    └── README.md

## ⚙️ Getting Started

### Prerequisites

- Java JDK
- Node.js
- npm
- Maven
- Git
- Configured database

### Clone the Repository

    git clone https://github.com/rupes25/printNow.git

    cd printNow

### Frontend Setup

    cd frontend

    npm install

    npm run dev

### Backend Setup

Navigate to the Spring Boot backend directory and configure the required database credentials, JWT secret, and other environment-specific properties.

Run the Spring Boot application using your preferred IDE or Maven:

    mvn spring-boot:run

Ensure that the frontend API configuration points to the running backend server.

## 🎯 Project Objectives

- Digitize traditional printing shop operations.
- Reduce unnecessary physical visits to printing shops.
- Simplify document submission and order management.
- Improve communication between customers and shop owners.
- Provide a secure and maintainable backend architecture.
- Deliver a centralized platform for local printing services.

## 📈 Future Enhancements

- Online payment gateway integration.
- Location-based printing shop discovery.
- Real-time notifications using WebSockets.
- Redis-based caching.
- Automated email notifications.
- Order history and invoice generation.
- Shop ratings and customer reviews.
- Advanced shop owner analytics.
- Docker-based containerization.
- CI/CD pipeline integration.
- Cloud deployment and monitoring.

## 💡 Engineering Concepts

This project demonstrates practical implementation of several software engineering concepts:

- RESTful API development.
- Authentication and authorization.
- Role-based access control.
- Object-oriented programming.
- Layered backend architecture.
- Database management.
- Dependency injection.
- Component-based frontend development.
- Client-server communication.
- Business logic separation.
- Version control and source code management.

## 👨‍💻 Developer

**Rupesh Kumar**

Backend Developer | Java | Spring Boot | REST APIs | Full-Stack Development

GitHub: https://github.com/rupes25

---

⭐ If you find this project interesting, consider giving the repository a star.

**PrintNow — Simplifying printing through technology.**
