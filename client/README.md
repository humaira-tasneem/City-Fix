# CityFix Frontend

React frontend for the CityFix Community Issue Reporting System.

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Production Build
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

## 🌐 Development Server

The development server runs on `http://localhost:3000` and automatically proxies API calls to the backend server at `http://localhost:5000`.

## 📁 Project Structure

```
client/
├── public/
│   ├── vite.svg
│   └── index.html
├── src/
│   ├── components/          # React components
│   │   ├── AdminDashboard.jsx
│   │   ├── CitizenDashboard.jsx
│   │   ├── WorkerDashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Navbar.jsx
│   │   ├── UserTypeSelection.jsx
│   │   ├── WorkerManagement.jsx
│   │   └── ThemeToggle.jsx
│   ├── context/             # React contexts
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   ├── pages/               # Page components
│   │   ├── Dashboard.jsx
│   │   └── Home.jsx
│   ├── assets/              # Static assets
│   ├── App.jsx              # Main app component
│   ├── App.css              # App styles
│   ├── index.css            # Global styles
│   └── main.jsx             # App entry point
├── package.json             # Dependencies and scripts
├── vite.config.js           # Vite configuration
└── README.md                # This file
```

## 🎨 Features

### User Roles
- **Citizens**: Register, submit reports, track status
- **Workers**: View assigned tasks, update progress
- **Admins**: Manage all reports, assign workers, analytics

### UI Features
- **Responsive Design**: Works on desktop and mobile
- **Dark/Light Theme**: Toggle between themes
- **Interactive Maps**: Andhra Pradesh coverage visualization
- **File Upload**: Photo upload for reports
- **Real-time Updates**: Live status tracking
- **Premium UI**: Glass morphism and gradient effects

### Components
- **Authentication**: Login/Register with role selection
- **Dashboards**: Role-specific interfaces
- **Maps**: Geographic visualization of reports and workers
- **Forms**: Report submission and management
- **Analytics**: Performance reports and statistics

## 🔧 Configuration

### Environment Variables
Create `.env` file in client directory:
```env
VITE_API_URL=http://localhost:5000
VITE_APP_NAME=CityFix
```

### API Integration
The frontend communicates with the backend through:
- Axios for HTTP requests
- JWT tokens for authentication
- FormData for file uploads
- Proxy configuration for development

## 🎯 User Flows

### Citizen Flow
1. Visit homepage → Get Started
2. Select "Citizen" → Register/Login
3. Submit reports with photos and location
4. Track report status and updates

### Worker Flow
1. Visit homepage → Get Started
2. Select "Worker" → Login
3. View assigned tasks
4. Update task status and upload progress photos

### Admin Flow
1. Visit homepage → Get Started
2. Select "Admin" → Login
3. View all reports and analytics
4. Assign workers to reports
5. Manage worker accounts
6. Export data and performance reports

## 🚀 Deployment

### Netlify (Recommended)
```bash
# Build the project
npm run build

# Deploy dist folder to Netlify
# Drag and drop 'dist' folder to netlify.com
```

### Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Manual Deployment
```bash
# Build for production
npm run build

# Upload 'dist' folder to your web server
```

## 🔗 Backend Integration

### API Endpoints Used
- `POST /api/register` - User registration
- `POST /api/login` - User authentication
- `GET /api/reports` - Fetch reports
- `POST /api/reports` - Submit new report
- `PUT /api/reports/:id/status` - Update report status
- `GET /api/workers` - Fetch workers (admin only)
- `POST /api/workers` - Create worker (admin only)

### Authentication
- JWT tokens stored in sessionStorage
- Automatic token refresh
- Role-based route protection
- Session expires on browser close

## 🎨 Styling

### Theme System
- CSS custom properties for theming
- Light and dark mode support
- Aurora gradient theme
- Glass morphism effects
- Smooth animations and transitions

### Responsive Design
- Mobile-first approach
- Bootstrap components
- Custom CSS for premium effects
- Optimized for all screen sizes

## 🛠️ Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Features
1. Create component in `src/components/`
2. Add routing in `App.jsx`
3. Update context if needed
4. Style with CSS custom properties
5. Test on different screen sizes

## 📱 Progressive Web App

The app includes PWA features:
- Responsive design
- Fast loading
- Offline-ready (can be extended)
- Mobile-friendly interface

## 🔒 Security

- XSS protection through React
- CSRF protection via JWT
- Input validation
- Secure file upload handling
- Environment variable protection

## 📞 Support

For development issues:
1. Check browser console for errors
2. Verify backend is running on port 5000
3. Check network tab for API call failures
4. Ensure all dependencies are installed
5. Clear browser cache if needed

## 🎉 Features Showcase

### Maps & Visualization
- Interactive Andhra Pradesh map
- Real-time report markers
- Worker coverage areas
- Geographic analytics
- Hotspot identification

### User Experience
- Intuitive navigation
- Role-based interfaces
- Smooth animations
- Premium visual effects
- Consistent design language

### Performance
- Fast loading times
- Optimized bundle size
- Lazy loading components
- Efficient state management
- Responsive interactions