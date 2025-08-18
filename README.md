# Album Intro Frontend

> **Agradecimientos**: Gracias a Gonzalo Martínez Sastre por el desarrollo de este proyecto.
> 
> **Nota**: El resto de este README fue generado por IA.

-------

This is a monorepo containing both the frontend application and backoffice for an interactive album system. The project consists of two main applications:

- **Front**: Student-facing application for viewing and interacting with the album
- **Backoffice**: Administrative interface for managing students, admins, and album content

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd album-intro-front
```

2. Install dependencies for both applications:
```bash
# Install frontend dependencies
cd front
npm install

# Install backoffice dependencies
cd ../backoffice
npm install
```

3. Set up environment variables (see [Environment Variables](#environment-variables) section)

4. Start the development servers:
```bash
# Terminal 1 - Frontend (runs on port 3000)
cd front
npm run dev

# Terminal 2 - Backoffice (runs on port 3001)
cd backoffice
npm run dev
```

## 🌍 Environment Variables

Both applications require environment variables to configure API endpoints and other settings.

### Required Environment Variables

Create `.env` files in both `front/` and `backoffice/` directories with the following variables:

#### `VITE_API_URL`
- **Purpose**: Backend API server URL
- **Default**: `http://localhost:3002`
- **Description**: Base URL for all API requests. Both frontend and backoffice use this to communicate with the backend server.
- **Examples**:
  - Development: `http://localhost:3002`
  - Production: `https://api.youralbum.com/api`

### Environment File Structure

Create these files:

```
front/.env
backoffice/.env
```

### Example Configuration

**front/.env**:
```env
VITE_API_URL=http://localhost:3002/api
```

**backoffice/.env**:
```env
VITE_API_URL=http://localhost:3002/api
```

### Important Notes

- **Vite Prefix**: Environment variables must be prefixed with `VITE_` to be accessible in the browser
- **API URL Format**: The socket service in backoffice automatically removes `/api` suffix for WebSocket connections
- **Development**: If no `VITE_API_URL` is provided, both apps default to `http://localhost:3002`
- **Security**: Never commit `.env` files with sensitive production values

## 📁 Project Structure

```
album-intro-front/
├── front/                      # Student-facing frontend
│   ├── src/
│   │   ├── api/               # API integration layer
│   │   ├── components/        # React components
│   │   ├── pages/            # Application pages
│   │   ├── store/            # State management (Zustand)
│   │   └── types/            # TypeScript definitions
│   ├── Dockerfile            # Docker configuration
│   └── package.json
├── backoffice/                # Administrative interface
│   ├── src/
│   │   ├── api/              # API integration layer
│   │   ├── components/       # React components
│   │   ├── pages/           # Application pages
│   │   ├── services/        # Business logic (Socket.io)
│   │   ├── store/           # State management (Zustand)
│   │   └── types/           # TypeScript definitions
│   ├── Dockerfile           # Docker configuration
│   └── package.json
└── README.md
```

## 🛠 Available Scripts

### Frontend (`front/`)
- `npm run dev` - Start development server (Vite)
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Backoffice (`backoffice/`)
- `npm run dev` - Start development server on port 3001
- `npm run build` - Build for production
- `npm run preview` - Preview production build on port 3001

## 🐳 Docker Deployment

Both applications include Dockerfiles for containerized deployment.

### Build Images

```bash
# Build frontend image
cd front
docker build -t album-frontend .

# Build backoffice image
cd backoffice
docker build -t album-backoffice .
```

### Run Containers

```bash
# Run frontend (exposed on port 3000)
docker run -p 3000:3000 album-frontend

# Run backoffice (exposed on port 3001)
docker run -p 3001:3001 album-backoffice
```

## 🔧 Technology Stack

### Frontend
- **React 19** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Chakra UI** - Component library
- **Zustand** - State management
- **React Query** - Server state management
- **React Router** - Navigation
- **Axios** - HTTP client

### Backoffice
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Chakra UI** - Component library
- **Zustand** - State management
- **React Query** - Server state management
- **Socket.io Client** - Real-time communication
- **Recharts** - Data visualization
- **Axios** - HTTP client

## 🔒 Authentication

Both applications implement JWT-based authentication with:
- Access token for API requests
- Automatic token refresh mechanism
- Protected routes requiring authentication
- Centralized auth state management

## 📝 Development Notes

- The project uses **Vite** as the build tool for both applications
- **Socket.io** is used in the backoffice for real-time features
- Both apps share similar API integration patterns
- Environment variables are processed at build time by Vite
- The backend API should implement CORS for cross-origin requests

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test in both frontend and backoffice
5. Submit a pull request

---

*Credits to Gonza for the original code :)*
