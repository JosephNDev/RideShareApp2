# Rideshare MVP Design Guidelines

## Design Approach
**Reference-Based**: Drawing inspiration from premium rideshare apps (Uber, Lyft) with modern dark mode aesthetics, focusing on mobile-first execution and elegant glassmorphism effects.

## Core Design Elements

### Typography
- **Primary Font**: System font stack for optimal performance
- **Hierarchy**:
  - Hero/Headers: text-3xl to text-4xl, font-bold
  - Subheadings: text-xl to text-2xl, font-semibold
  - Body: text-base, font-normal
  - Small/Meta: text-sm, font-medium
  - Buttons/CTAs: text-base, font-semibold

### Layout System
**Spacing Primitives**: Use Tailwind units of 2, 4, 6, 8, 12, 16 (p-2, m-4, space-y-6, gap-8, py-12, px-16)
- Consistent padding: p-4 for cards, p-6 for modals, px-4 for page containers
- Vertical rhythm: space-y-4 for form groups, space-y-6 for sections
- Component spacing: gap-4 for flex/grid layouts

### Theme: Elegant Dark Mode
**Visual Treatment**:
- Glassmorphism cards with subtle backdrop-blur and semi-transparent backgrounds
- Soft shadows (shadow-lg, shadow-xl) for depth hierarchy
- Rounded corners: rounded-xl for cards, rounded-lg for buttons, rounded-full for avatars
- Tasteful gradients: subtle purple-to-blue or teal-to-cyan for CTAs and accents (no neon overload)

### Component Library

**Navigation**:
- Sticky top navbar with translucent blur background (backdrop-blur-lg)
- Brand logo left, auth status/avatar right
- Height: h-16, padding: px-4

**Bottom Sheet** (Ride Request Form):
- Headless UI Dialog with Framer Motion spring animation
- Slides up from bottom on mobile
- Glassmorphism card treatment
- Close button top-right
- Form inputs with validation states

**Primary CTA Button**:
- Floating gradient button (fixed positioning on map view)
- Large touch target: min-h-12, px-8
- Gradient background with soft shadow
- Prominent placement: bottom-6 center or bottom-right

**Map View**:
- Full viewport height minus navbar
- Clean, modern Mapbox style (dark theme preferred)
- Custom markers for pickup (pin icon), dropoff (flag icon), rider (location dot)
- Fit bounds to show all relevant markers

**Cards & Containers**:
- Glassmorphism effect: backdrop-blur-md with semi-transparent background
- Border: border border-opacity-20 for subtle definition
- Shadow: shadow-xl for elevation
- Padding: p-6 for content

**Form Elements**:
- Input fields: h-12, rounded-lg, px-4
- Inline validation errors in red below inputs
- Focus states with ring-2 ring-offset-2
- Label above input: text-sm font-medium mb-2

**Status Chips**:
- Pill-shaped: rounded-full, px-4, py-1
- Different colors per status (success, warning, info)
- Soft pulsing animation for active states

**Driver Card** (Ride Status page):
- Avatar: rounded-full, w-16 h-16
- Car details and rating with star icon
- Glassmorphism background
- Grid or flex layout for info

### Animations
**Minimal & Purposeful**:
- Bottom sheet: Framer Motion spring with `type: "spring", damping: 25, stiffness: 300`
- Status chips: Subtle pulse animation for active ride
- Button hover: Slight scale (1.02) and brightness increase
- Skeleton loaders: Shimmer effect for map/content loading
- Toasts: Slide-in from top with react-hot-toast

**NO animations for**:
- Map interactions (keep native Mapbox smoothness)
- Excessive page transitions
- Background decorative elements

### UI States & Feedback
- **Loading**: Skeleton loaders (animated gradient shimmer) for map and form areas
- **Success**: Green toast notification (react-hot-toast)
- **Error**: Red toast with descriptive message
- **Empty states**: Centered icon + message for no rides
- **Focus states**: Visible ring on all interactive elements

### Accessibility
- Color contrast: WCAG AA+ compliance
- Focus indicators: ring-2 visible on all focusable elements
- Keyboard navigation: All forms and buttons reachable via Tab
- Touch targets: Minimum 44x44px for mobile buttons
- Alt text for all icons used as standalone elements

### Responsive Behavior
**Mobile-first breakpoints**:
- Base (< 640px): Single column, full-width components, bottom sheet native
- md (≥ 768px): Can introduce sidebar or wider forms
- lg (≥ 1024px): Desktop layout with side panel for ride request

**Key adaptations**:
- Bottom sheet: Full-screen modal on mobile, drawer on desktop
- Map: Full height on mobile, split view possible on desktop
- Navbar: Hamburger menu if needed on mobile, full nav on desktop

## Page-Specific Guidelines

### Login/Register Page
- Centered card: max-w-md, glassmorphism treatment
- Form inputs stacked vertically with space-y-4
- Primary button full-width
- Link to switch between login/register below form

### Rider Home
- Full-screen map (calc(100vh - navbar height))
- Floating gradient CTA button: "Request a Ride" positioned bottom-6 right-6
- Skeleton loader overlay until geolocation ready
- Markers auto-fit to map bounds

### Ride Request Form (Bottom Sheet)
- Pickup input: "Use current location" button + manual input
- Dropoff input: Text field with validation
- Price estimate display: Large, prominent typography
- Submit button: Full-width, gradient, at bottom
- Form validation: Inline errors below each field

### Ride Status Page
- Driver card at top: Avatar, name, car details, rating (placeholder stars)
- Price display: Large text with "Estimated" label
- Status chip: Current ride status with color coding
- Map showing route (if available)
- Auto-updates via Socket.IO subscription
- Fallback polling every 5s if socket disconnects

## Performance Considerations
- Lazy-load Mapbox only when needed
- Optimize image assets (driver avatars) with appropriate sizing
- Use Tailwind JIT for minimal CSS bundle
- Target Lighthouse mobile score ≥ 85

## Visual Hierarchy Priorities
1. Map presence (full viewport on mobile)
2. Primary CTA (floating, always visible)
3. Ride status/price (when active)
4. Driver information (trust-building)
5. Form inputs (clear, validated)