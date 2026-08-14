# SafeGuard AI Frontend - Quick Start Guide

## Getting Started

### 1. Installation
```bash
cd frontend
npm install
npm run dev
```

### 2. Access the Application
- **Landing Page**: http://localhost:5173/
- **Login Page**: http://localhost:5173/login
- **Dashboard**: http://localhost:5173/dashboard (after login)

### 3. Demo Credentials
```
Username: admin
Password: admin123
```

---

## Key Routes

| Path | Component | Description |
|------|-----------|-------------|
| `/` | Landing | Product landing page |
| `/login` | Login | Authentication page |
| `/dashboard` | DashboardLayout | Main dashboard hub |
| `/dashboard` | Overview | Dashboard overview/home |
| `/dashboard/keywords` | Restrictions | Keyword restrictions |
| `/dashboard/apps` | Restrictions | App restrictions |
| `/dashboard/activity` | ActivityLogs | Activity timeline |
| `/dashboard/settings` | Settings | System settings |

---

## Design System Quick Reference

### Colors
```jsx
// Primary (Trust & Safety)
text-primary-600 | bg-primary-100 | border-primary-200

// Secondary (Growth)
text-secondary-600 | bg-secondary-100 | border-secondary-200

// Accent (Energy)
text-accent-600 | bg-accent-100 | border-accent-200

// Danger (Alerts)
text-danger-600 | bg-danger-100 | border-danger-200

// Neutral
text-soft-900 | bg-soft-50 | border-soft-100
```

### Typography
```jsx
// Headings (Poppins bold)
<h1 className="text-4xl md:text-6xl font-bold">

// Section Headers (Poppins, semibold)
<h2 className="text-2xl md:text-3xl font-semibold">

// Body Text (Inter)
<p className="text-base md:text-lg text-soft-600">

// Labels
<label className="text-sm font-semibold">
```

---

## Component Usage Examples

### 1. Buttons
```jsx
import { Button } from '@/components/common';
import { Plus, Save, Trash2 } from 'lucide-react';

// Primary button
<Button variant="primary" size="md" onClick={handleClick}>
  Create New
</Button>

// With icon
<Button variant="primary" icon={Plus}>
  Add Item
</Button>

// Loading state
<Button isLoading={isLoading}>
  Saving...
</Button>

// Danger action
<Button variant="danger" icon={Trash2}>
  Delete
</Button>
```

### 2. Cards
```jsx
import { Card } from '@/components/common';

// Basic card
<Card>
  <h3>Title</h3>
  <p>Content here</p>
</Card>

// Hoverable card
<Card hoverable onClick={() => navigate('/details')}>
  <h3>Clickable Card</h3>
  <p>Hover effect</p>
</Card>
```

### 3. Badges
```jsx
import { Badge } from '@/components/common';

// Status badges
<Badge variant="success">Safe</Badge>
<Badge variant="warning">Warning</Badge>
<Badge variant="danger">Critical</Badge>

// With sizes
<Badge variant="success" size="sm">Small</Badge>
<Badge variant="success" size="lg">Large</Badge>
```

### 4. Stats Card
```jsx
import { StatsCard } from '@/components/dashboard';
import { Shield } from 'lucide-react';

<StatsCard
  title="Safety Alerts"
  value={42}
  unit="today"
  icon={Shield}
  status="critical"
  trend={{ value: 12, isPositive: false }}
  onClick={() => navigate('/alerts')}
/>
```

### 5. Alert & Notifications
```jsx
import { Alert } from '@/components/common';

<Alert
  type="success"
  title="Success"
  message="Operation completed successfully"
  onClose={() => setSaveSuccess(false)}
/>

<Alert
  type="error"
  title="Error"
  message="Something went wrong"
/>
```

### 6. Modals
```jsx
import { Modal } from '@/components/common';

<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Confirm Action"
  size="md"
  footer={
    <div className="flex gap-3">
      <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
      <Button variant="primary" onClick={handleConfirm}>Confirm</Button>
    </div>
  }
>
  Are you sure you want to proceed?
</Modal>
```

### 7. Section Header
```jsx
import { SectionHeader } from '@/components/common';
import { Settings } from 'lucide-react';

<SectionHeader
  title="Settings"
  subtitle="Configure your preferences"
  icon={Settings}
  size="lg"
  action={<Button>Export</Button>}
/>
```

### 8. Landing Sections
```jsx
import {
  HeroSection,
  FeaturesSection,
  HowItWorks,
  TargetUsersSection,
  CTASection,
} from '@/components/landing';

function Landing() {
  return (
    <>
      <HeroSection onGetStarted={handleStart} />
      <FeaturesSection />
      <HowItWorks />
      <TargetUsersSection />
      <CTASection />
    </>
  );
}
```

---

## Animations

### Framer Motion Examples
```jsx
import { motion } from 'framer-motion';

// Fade in on scroll
<motion.div
  initial={{ opacity: 0, y: 20 }}
  whileInView={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.6 }}
>
  Content
</motion.div>

// Hover effect
<motion.div
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.95 }}
>
  Interactive element
</motion.div>

// Stagger children
<motion.div
  variants={{
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }}
  initial="hidden"
  animate="visible"
>
  {items.map(item => <motion.div variants={itemVariants}>{item}</motion.div>)}
</motion.div>
```

### CSS Animations
```jsx
// Tailwind animations
<div className="animate-slideUp">Slides up</div>
<div className="animate-fadeIn">Fades in</div>
<div className="animate-pulse">Pulsing</div>
```

---

## Responsive Design

```jsx
// Mobile first approach
<div className="text-sm md:text-base lg:text-lg">
  Responsive text
</div>

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  Responsive grid
</div>

// Hide/Show at breakpoints
<div className="hidden md:block">Desktop only</div>
<div className="md:hidden">Mobile only</div>
```

---

## Common Patterns

### Page with Header and Content
```jsx
import { SectionHeader, Card } from '@/components/common';

export default function Page() {
  return (
    <div className="space-y-8">
      <SectionHeader
        title="Page Title"
        subtitle="Description"
        size="lg"
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>Content</Card>
      </div>
    </div>
  );
}
```

### Form with Inputs
```jsx
import { Button } from '@/components/common';

function Form() {
  return (
    <form className="space-y-5">
      <div>
        <label className="block text-sm font-semibold text-soft-900 mb-2">
          Input Label
        </label>
        <input
          type="text"
          className="w-full px-4 py-3 border border-soft-200 rounded-lg focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
          placeholder="Enter value"
        />
      </div>
      
      <Button variant="primary" type="submit">
        Submit
      </Button>
    </form>
  );
}
```

### List with Actions
```jsx
<div className="space-y-2">
  {items.map((item) => (
    <div key={item.id} className="flex items-center justify-between p-4 rounded-lg hover:bg-soft-50 transition">
      <div>
        <h4 className="font-semibold">{item.name}</h4>
        <p className="text-sm text-soft-600">{item.description}</p>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" size="sm">Edit</Button>
        <Button variant="danger" size="sm">Delete</Button>
      </div>
    </div>
  ))}
</div>
```

---

## Browser Support

- Chrome/Edge: Latest 2 versions
- Firefox: Latest 2 versions
- Safari: Latest 2 versions
- Mobile browsers: iOS 12+, Android 5+

---

## Performance Tips

1. **Use React.memo for expensive components**
   ```jsx
   export default React.memo(ExpensiveComponent);
   ```

2. **Code split with Route-based lazy loading**
   ```jsx
   const Settings = lazy(() => import('./pages/Settings'));
   ```

3. **Optimize animations with whileInView**
   Only animate when element enters viewport

4. **Keep component re-renders minimal**
   Use useCallback for handlers

---

## Troubleshooting

### Styling not applied
- Check if Tailwind classes are spelled correctly
- Verify tailwind.config.js includes your file paths
- Run `npm run dev` with `--force` flag

### Animations not working
- Ensure Framer Motion is imported: `import { motion } from 'framer-motion'`
- Check animation variants are properly defined
- Verify `whileInView` is used with Intersection Observer

### Colors not matching
- Check color values in tailwind.config.js
- Use DevTools to inspect computed styles
- Ensure you're using correct color shade (e.g., `primary-600` not `primary-500`)

---

## Resources

- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [Framer Motion Docs](https://www.framer.com/motion)
- [React Router Docs](https://reactrouter.com)
- [Lucide Icons](https://lucide.dev)

---

## Version Info

- React: 19.2.4
- TailwindCSS: 4.2.1
- Framer Motion: 12.38.0
- Lucide React: 0.577.0
- React Router: 7.13.1

---

## Support & Maintenance

All components are production-ready and include:
- ✅ Type-safe props
- ✅ Accessibility features
- ✅ Mobile responsiveness
- ✅ Dark mode compatibility
- ✅ Loading states
- ✅ Error handling
- ✅ Smooth animations

For updates or new features, refer to DESIGN_SYSTEM.md

---

**SafeGuard AI Frontend is ready for production deployment! 🚀**
