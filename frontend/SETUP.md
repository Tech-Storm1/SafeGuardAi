# SafeGuard AI Frontend - Setup & Deployment Guide

## Table of Contents
1. [Development Setup](#development-setup)
2. [Project Structure](#project-structure)
3. [Available Scripts](#available-scripts)
4. [Design System Integration](#design-system-integration)
5. [Deployment](#deployment)
6. [Environment Variables](#environment-variables)

---

## Development Setup

### Prerequisites
- Node.js 18+ with npm
- Git
- A code editor (VS Code recommended)

### Initial Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```
   
   This will install:
   - React & React DOM
   - React Router for navigation
   - Tailwind CSS for styling
   - Framer Motion for animations
   - Lucide React for icons
   - Axios for API calls
   - Development tools (Vite, ESLint)

3. **Start development server**
   ```bash
   npm run dev
   ```
   
   Server will run at: `http://localhost:5173`

4. **Open in browser**
   ```
   http://localhost:5173
   ```

---

## Project Structure

```
frontend/
├── src/
│   ├── api/
│   │   └── axios.js                 # API configuration
│   │
│   ├── components/
│   │   ├── common/                  # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Alert.jsx
│   │   │   ├── Loader.jsx
│   │   │   ├── SectionHeader.jsx
│   │   │   ├── Modal.jsx
│   │   │   └── index.js
│   │   │
│   │   ├── dashboard/               # Dashboard components
│   │   │   ├── StatsCard.jsx
│   │   │   ├── AlertFeed.jsx
│   │   │   ├── QuickActions.jsx
│   │   │   ├── Chart.jsx
│   │   │   └── index.js
│   │   │
│   │   ├── landing/                 # Landing page sections
│   │   │   ├── HeroSection.jsx
│   │   │   ├── FeaturesSection.jsx
│   │   │   ├── HowItWorks.jsx
│   │   │   ├── TargetUsersSection.jsx
│   │   │   ├── CTASection.jsx
│   │   │   └── index.js
│   │   │
│   │   ├── DashboardLayout.jsx      # Main dashboard layout
│   │   ├── Header.jsx               # Page header
│   │   └── Sidebar.jsx              # Navigation sidebar
│   │
│   ├── pages/
│   │   ├── Landing.jsx              # Landing page
│   │   ├── Login.jsx                # Login page
│   │   ├── Overview.jsx             # Dashboard home
│   │   ├── Restrictions.jsx         # Restrictions manager
│   │   ├── ActivityLogs.jsx         # Activity timeline
│   │   └── Settings.jsx             # System settings
│   │
│   ├── assets/                      # Static assets
│   ├── App.jsx                      # App component with routing
│   ├── App.css                      # Global styles
│   ├── main.jsx                     # Entry point
│   └── index.css                    # Base styles
│
├── public/                          # Public static files
├── package.json                     # Dependencies & scripts
├── vite.config.js                   # Vite configuration
├── tailwind.config.js               # Tailwind CSS config
├── eslint.config.js                 # ESLint configuration
├── DESIGN_SYSTEM.md                 # Design system docs
├── QUICK_START.md                   # Quick reference guide
└── index.html                       # HTML template
```

---

## Available Scripts

### Development
```bash
npm run dev
```
Starts the development server with hot module replacement (HMR)

### Production Build
```bash
npm run build
```
Creates an optimized production build in `dist/` directory

### Preview Production Build
```bash
npm run preview
```
Preview the production build locally

### Linting
```bash
npm run lint
```
Check code for linting errors

---

## Design System Integration

### Colors Available

**Primary (Trust & Safety)**
```
primary-50 through primary-900
Usage: text-primary-600, bg-primary-50, border-primary-200
```

**Secondary (Growth & Learning)**
```
secondary-400 through secondary-700
Usage: text-secondary-600, bg-secondary-100, border-secondary-200
```

**Accent (Energy & Warnings)**
```
accent-400 through accent-600
Usage: text-accent-600, bg-accent-50, border-accent-100
```

**Danger (Alerts)**
```
danger-400 through danger-700
Usage: text-danger-600, bg-danger-50, border-danger-200
```

**Neutral (Clean Dashboard)**
```
soft-50 through soft-900
Usage: text-soft-900, bg-soft-50, border-soft-100
```

### Font Families

- **Headings**: Poppins (configured in tailwind.config.js)
- **Body**: Inter (configured in tailwind.config.js)

### Custom Shadows

```
shadow-soft      # Subtle shadows (0 10px 30px rgba(0, 0, 0, 0.08))
shadow-medium    # Medium shadows (0 15px 40px rgba(0, 0, 0, 0.12))
shadow-hard      # Strong shadows (0 20px 50px rgba(0, 0, 0, 0.15))
shadow-glow      # Glow effects (0 0 20px rgba(37, 99, 235, 0.3))
```

### Custom Animations

```
animate-slideUp  # Slide up animation (0.6s)
animate-fadeIn   # Fade in animation (0.6s)
animate-shimmer  # Loading shimmer (2s)
```

---

## Deployment

### Vercel (Recommended)

1. **Push code to Git**
   ```bash
   git push origin main
   ```

2. **Deploy to Vercel**
   ```bash
   npm install -g vercel
   vercel
   ```

3. **Follow the prompts**
   - Select framework: Vite
   - Configure build: Use default
   - Configure output: dist/

### Docker

1. **Create Dockerfile**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm ci
   COPY . .
   RUN npm run build
   EXPOSE 3000
   CMD ["npm", "run", "preview"]
   ```

2. **Build image**
   ```bash
   docker build -t safeguard-frontend .
   ```

3. **Run container**
   ```bash
   docker run -p 3000:3000 safeguard-frontend
   ```

### Static Hosting (GitHub Pages, Netlify)

1. **Build for production**
   ```bash
   npm run build
   ```

2. **Deploy the `dist/` folder**
   - Upload to GitHub Pages, Netlify, or similar service

---

## Environment Variables

### Development (.env.local)
```
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=SafeGuard AI
VITE_APP_VERSION=1.0.0
```

### Production (.env.production)
```
VITE_API_URL=https://api.safeguard.ai
VITE_APP_NAME=SafeGuard AI
VITE_APP_VERSION=1.0.0
```

### Access in Code
```jsx
const apiUrl = import.meta.env.VITE_API_URL;
const appName = import.meta.env.VITE_APP_NAME;
```

---

## Component Development Workflow

### Creating a New Component

1. **Create component file**
   ```jsx
   // src/components/custom/MyComponent.jsx
   import React from 'react';
   import { motion } from 'framer-motion';
   
   export const MyComponent = ({ title, children }) => {
     return (
       <motion.div
         initial={{ opacity: 0 }}
         animate={{ opacity: 1 }}
         className="p-6 rounded-lg bg-white shadow-soft"
       >
         <h2 className="text-lg font-bold text-soft-900">{title}</h2>
         {children}
       </motion.div>
     );
   };
   
   export default MyComponent;
   ```

2. **Use in a page**
   ```jsx
   import { MyComponent } from '@/components/custom/MyComponent';
   
   export default function Page() {
     return (
       <MyComponent title="Welcome">
         <p>Content here</p>
       </MyComponent>
     );
   }
   ```

### Component Testing Checklist
- [ ] Component renders without errors
- [ ] Props work as expected
- [ ] Responsive on mobile/tablet/desktop
- [ ] Animations are smooth
- [ ] Accessibility features are present
- [ ] TypeScript types are correct (if using)

---

## Performance Optimization Tips

### 1. Code Splitting
```jsx
import { lazy, Suspense } from 'react';

const Settings = lazy(() => import('./pages/Settings'));

<Suspense fallback={<Loader />}>
  <Settings />
</Suspense>
```

### 2. Memoization
```jsx
import { memo } from 'react';

export const ExpensiveComponent = memo(({ data }) => {
  return <div>{data}</div>;
});
```

### 3. Image Optimization
```jsx
// Use optimized images
<img 
  src="/images/logo.webp" 
  alt="Logo"
  loading="lazy"
  width={100}
  height={100}
/>
```

### 4. CSS Optimization
- Tailwind CSS automatically purges unused styles
- Keep component styles scoped
- Use CSS modules for complex styles

---

## Browser Compatibility

| Browser | Minimum Version | Status |
|---------|-----------------|--------|
| Chrome | 90+ | ✅ Fully supported |
| Firefox | 88+ | ✅ Fully supported |
| Safari | 14+ | ✅ Fully supported |
| Edge | 90+ | ✅ Fully supported |
| Mobile (iOS) | 12+ | ✅ Fully supported |
| Mobile (Android) | 5+ | ✅ Fully supported |

---

## Troubleshooting

### Issue: Styling not applied
**Solution:**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Issue: Port 5173 in use
**Solution:**
```bash
# Use different port
npm run dev -- --port 3000
```

### Issue: Module not found
**Solution:**
```jsx
// Check import path spelling
// Use correct case (case-sensitive on Linux/Mac)
import { Component } from '@/components/Component';  // Correct
import { component } from '@/components/component';  // Wrong
```

### Issue: Animations lagging
**Solution:**
```jsx
// Use whileInView to animate only visible elements
<motion.div whileInView={{ /* animate */ }}>
  Content only animates when in viewport
</motion.div>
```

---

## CI/CD Integration

### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run lint
      - run: npm run build
      - uses: JamesIves/github-pages-deploy-action@v4
        with:
          branch: gh-pages
          folder: dist
```

---

## Maintenance

### Regular Tasks
- [ ] Update dependencies: `npm update`
- [ ] Audit for security: `npm audit`
- [ ] Run linter: `npm run lint`
- [ ] Test all pages and flows
- [ ] Performance testing

### Monthly
- [ ] Review and update design system
- [ ] Check browser compatibility
- [ ] Performance audit
- [ ] Security review

---

## Support & Documentation

- **Design System**: See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)
- **Quick Reference**: See [QUICK_START.md](QUICK_START.md)
- **Component Library**: Check `src/components/` folders
- **Issues**: Check GitHub Issues or contact team

---

**Deployment ready! Your SafeGuard AI frontend is production-grade. 🚀**

For additional support, refer to:
- Component documentation
- Design system guidelines
- Vite documentation
- React documentation
- Tailwind CSS documentation
