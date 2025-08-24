# Share Places - Full Stack Application

A modern full-stack web application for sharing and discovering places around the world. Users can create accounts, upload place images, add descriptions, and view locations on interactive maps.

## 🚀 Live Demo

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:6300

## 📋 Table of Contents

- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Architecture Overview](#-architecture-overview)
- [Project Structure](#-project-structure)
- [Installation & Setup](#-installation--setup)
- [Usage Guide](#-usage-guide)
- [API Documentation](#-api-documentation)
- [Development](#-development)
- [Deployment](#-deployment)

## ✨ Features

### 🔐 Authentication
- User registration with profile images
- Secure login/logout functionality
- JWT token-based authentication
- Password hashing with bcrypt

### 📍 Places Management
- Create, edit, and delete places
- Upload place images
- Add descriptions and addresses
- Automatic geocoding of addresses

### 🗺️ Interactive Maps
- Real-time location mapping
- Interactive map views with custom markers
- Address-to-coordinates conversion
- Free geocoding service integration

### 🎨 Modern UI/UX
- Responsive design for all devices
- Modern gradient styling
- Smooth animations and transitions
- Glassmorphism effects
- Custom form validation

## 🛠️ Technology Stack

### Frontend
- **React 16.11.0** - UI framework
- **React Router DOM 5.3.4** - Client-side routing
- **CSS3** - Styling with modern features
- **Leaflet 1.9.4** - Interactive maps
- **React Transition Group** - Animations

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **Multer** - File upload handling
- **Axios** - HTTP client for geocoding

### Development Tools
- **Nodemon** - Auto-restart server
- **Concurrently** - Run multiple processes
- **React Scripts** - Build tools

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (MongoDB)     │
│                 │    │                 │    │                 │
│ • User Interface│    │ • REST API      │    │ • User Data     │
│ • State Mgmt    │    │ • Authentication│    │ • Places Data   │
│ • Routing       │    │ • File Upload   │    │ • Images        │
│ • Maps          │    │ • Geocoding     │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 📁 Project Structure

```
Share-Places/
├── FRONTEND/                          # React Application
│   ├── public/
│   │   ├── index.html                 # Main HTML template
│   │   └── manifest.json              # PWA manifest
│   ├── src/
│   │   ├── components/
│   │   │   ├── places/               # Places related components
│   │   │   │   ├── components/
│   │   │   │   │   ├── PlaceItem.js  # Individual place display
│   │   │   │   │   └── PlaceList.js  # List of places
│   │   │   │   └── pages/
│   │   │   │       ├── NewPlace.js   # Create new place
│   │   │   │       └── UpdatePlace.js # Edit place
│   │   │   ├── user/                 # User related components
│   │   │   │   ├── components/
│   │   │   │   │   ├── UserItem.js   # Individual user display
│   │   │   │   │   └── UsersList.js  # List of users
│   │   │   │   └── pages/
│   │   │   │       └── Auth.js       # Login/Register
│   │   │   └── shared/               # Shared components
│   │   │       ├── context/
│   │   │       │   └── auth-context.js # Authentication context
│   │   │       ├── FormElements/      # Reusable form components
│   │   │       │   ├── Button.js     # Custom button component
│   │   │       │   ├── Input.js      # Custom input component
│   │   │       │   └── ImageUpload.js # Image upload component
│   │   │       ├── hooks/            # Custom React hooks
│   │   │       │   ├── auth-hook.js  # Authentication hook
│   │   │       │   ├── form-hook.js  # Form management hook
│   │   │       │   └── http-hook.js  # HTTP requests hook
│   │   │       ├── Navigation/       # Navigation components
│   │   │       │   ├── MainHeader.js # Main header
│   │   │       │   ├── MainNavigation.js # Main navigation
│   │   │       │   └── NavLinks.js   # Navigation links
│   │   │       └── UIElements/       # UI components
│   │   │           ├── Avatar.js     # User avatar component
│   │   │           ├── Card.js       # Card container
│   │   │           ├── Map.js        # Interactive map
│   │   │           └── Modal.js      # Modal dialogs
│   │   ├── App.js                    # Main application component
│   │   ├── index.js                  # Application entry point
│   │   └── index.css                 # Global styles
│   └── package.json                  # Frontend dependencies
├── BACKEND/                          # Node.js Server
│   ├── controllers/                  # Route controllers
│   │   ├── places-controllers.js     # Places CRUD operations
│   │   └── users-controllers.js      # User authentication
│   ├── middleware/                   # Express middleware
│   │   ├── check-auth.js            # JWT authentication
│   │   └── file-upload.js           # File upload handling
│   ├── models/                       # Database models
│   │   ├── place.js                 # Place schema
│   │   ├── user.js                  # User schema
│   │   └── http-error.js            # Error handling
│   ├── routes/                       # API routes
│   │   ├── places-route.js          # Places endpoints
│   │   └── users-routes.js          # User endpoints
│   ├── uploads/                      # File storage
│   │   └── images/                  # Uploaded images
│   ├── util/                         # Utility functions
│   │   └── location.js              # Geocoding service
│   ├── app.js                        # Express server setup
│   └── package.json                  # Backend dependencies
├── package.json                      # Root package.json
├── README.md                         # This file
└── MAP_FEATURE.md                   # Map feature documentation
```

## 🔄 Application Flowchart

```
┌─────────────────┐
│   User Access   │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│ Authentication  │
│   Required?     │
└─────────┬───────┘
          │
    ┌─────┴─────┐
    │    Yes    │    No
    ▼           ▼
┌─────────┐ ┌─────────┐
│  Login  │ │ Register│
└────┬────┘ └────┬────┘
     │           │
     └─────┬─────┘
           │
           ▼
┌─────────────────┐
│  Dashboard      │
│  (All Users)    │
└─────────┬───────┘
          │
          ▼
┌─────────────────┐
│  User Actions   │
└─────────┬───────┘
          │
    ┌─────┴─────┐
    │           │
    ▼           ▼
┌─────────┐ ┌─────────┐
│View User│ │Add Place│
│ Places  │ │         │
└────┬────┘ └────┬────┘
     │           │
     ▼           ▼
┌─────────┐ ┌─────────┐
│View Map │ │Upload   │
│Location │ │Image    │
└─────────┘ └─────────┘
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- MongoDB (local or cloud)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Share-Places
```

### 2. Install Dependencies
```bash
# Install all dependencies (root, backend, and frontend)
npm run install-all
```

### 3. Environment Setup

The project uses environment variables for configuration. Copy the example files and configure them:

#### Backend Environment Setup
```bash
cd BACKEND
cp .env.example .env
```

**BACKEND/.env Configuration:**
```env
# Server Configuration
PORT=6300
NODE_ENV=development

# Database Configuration (Choose one option)
# Option 1: Individual variables
DB_USER=your_mongodb_username
DB_PASSWORD=your_mongodb_password
DB_NAME=share-places

# Option 2: Full connection string (uncomment and use this instead)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/share-places

# JWT Configuration
JWT_KEY=your-super-secret-jwt-key-change-this-in-production

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif
```

#### Frontend Environment Setup
```bash
cd FRONTEND
cp .env.example .env
```

**FRONTEND/.env Configuration:**
```env
# Backend API URL
REACT_APP_BACKEND_URL=http://localhost:6300/api

# Asset URL for serving images and files
REACT_APP_ASSET_URL=http://localhost:6300

# Environment
NODE_ENV=development
```

#### Important Notes:
- **Never commit `.env` files** - they contain sensitive information
- **Always use `.env.example`** as a template for new environments
- **Change default values** in production environments
- **Use strong JWT keys** in production

### 4. Start Development Servers
```bash
# Start both frontend and backend concurrently
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:6300

## 📖 Usage Guide

### 1. User Registration
1. Navigate to the application
2. Click "AUTHENTICATE"
3. Switch to "SIGNUP" mode
4. Fill in your details and upload a profile image
5. Click "SIGNUP"

### 2. Creating Places
1. Login to your account
2. Click "ADD PLACES" in the navigation
3. Fill in place details:
   - Title
   - Description
   - Address
   - Upload an image
4. Click "ADD PLACE"

### 3. Viewing Places
1. Click on any user from the dashboard
2. View their shared places
3. Click "VIEW ON MAP" to see location
4. Use "EDIT" to modify your own places

### 4. Map Features
- **Interactive Maps**: Zoom, pan, and explore
- **Custom Markers**: Beautiful location indicators
- **Address Geocoding**: Automatic coordinate conversion
- **Modal Display**: Elegant map presentation

## 🔌 API Documentation

### Authentication Endpoints

#### POST `/api/users/signup`
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "image": "file"
}
```

#### POST `/api/users/login`
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Places Endpoints

#### GET `/api/places`
Get all places

#### POST `/api/places`
Create a new place
```json
{
  "title": "Eiffel Tower",
  "description": "Iconic landmark in Paris",
  "address": "Champ de Mars, 5 Avenue Anatole France, 75007 Paris",
  "image": "file"
}
```

#### GET `/api/places/:placeId`
Get specific place

#### PATCH `/api/places/:placeId`
Update place

#### DELETE `/api/places/:placeId`
Delete place

### Users Endpoints

#### GET `/api/users`
Get all users

#### GET `/api/users/:userId/places`
Get places by specific user

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev              # Start both servers
npm run server           # Start backend only
npm run client           # Start frontend only

# Installation
npm run install-all      # Install all dependencies

# Build
npm run build            # Build frontend for production
```

### Code Structure

#### Frontend Architecture
- **Component-Based**: Modular React components
- **Context API**: Global state management
- **Custom Hooks**: Reusable logic
- **CSS Modules**: Scoped styling

#### Backend Architecture
- **MVC Pattern**: Model-View-Controller
- **Middleware**: Authentication and file upload
- **RESTful API**: Standard HTTP endpoints
- **Error Handling**: Centralized error management

### Key Features Implementation

#### Authentication Flow
1. User submits credentials
2. Backend validates and creates JWT
3. Frontend stores token in localStorage
4. Protected routes check token validity

#### File Upload System
1. Multer middleware handles file uploads
2. Files stored in `uploads/images/`
3. Unique filenames generated with UUID
4. File paths stored in database

#### Map Integration
1. Address submitted to geocoding service
2. Coordinates stored with place data
3. Leaflet renders interactive maps
4. Custom markers display locations

## 🚀 Deployment

### Frontend Deployment
```bash
# Build for production
npm run build

# Deploy to hosting service (Netlify, Vercel, etc.)
```

### Backend Deployment
```bash
# Set production environment variables
NODE_ENV=production
PORT=6300
MONGODB_URI=your-mongodb-uri
JWT_KEY=your-secret-key

# Deploy to hosting service (Heroku, Railway, etc.)
```

### Environment Variables

**Production Backend:**
```env
NODE_ENV=production
PORT=6300
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/share-places
JWT_KEY=your-secure-jwt-secret
```

**Production Frontend:**
```env
REACT_APP_BACKEND_URL=https://your-backend-url.com/api
REACT_APP_ASSET_URL=https://your-backend-url.com
```

## 🔧 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill process using port 6300
   npx kill-port 6300
   ```

2. **MongoDB Connection Issues**
   - Ensure MongoDB is running
   - Check connection string format
   - Verify network connectivity

3. **Map Not Loading**
   - Check internet connection
   - Verify Leaflet library loading
   - Check browser console for errors

4. **Image Upload Failures**
   - Ensure uploads directory exists
   - Check file permissions
   - Verify file size limits

## 📝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🤝 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the troubleshooting section

---

**Built with ❤️ using React, Node.js, and MongoDB**
