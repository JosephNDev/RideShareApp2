# RideShare MVP

## Overview

A premium rideshare application built as a full-stack monolith with real-time communication capabilities. The platform enables riders to request rides, get matched with nearby drivers, and track their journey in real-time. Features a mobile-first, dark-mode UI with glassmorphism effects inspired by modern rideshare apps like Uber and Lyft.

**Core Functionality:**
- User authentication with JWT tokens and refresh mechanism (15min access, 7day refresh)
- Dual-role system (riders and drivers can switch between modes)
- Real-time ride tracking and status updates via WebSockets
- Address geocoding using Nominatim (OpenStreetMap) API
- Geolocation-based driver matching using haversine distance calculations (5km radius, 1-hour activity window)
- Dynamic pricing based on distance ($3 base + $1.50/km, $5 minimum)
- In-ride chat messaging between riders and drivers
- Automatic DriverProfile creation on first driver mode use (upsert pattern)
- Atomic driver assignment with transaction-based state management
- **Mapbox GL integration with graceful WebGL fallback for environments without GPU support**

## Recent Changes

### November 18, 2025 - MVP Complete ✅
- ✅ **Mapbox Integration**: Replaced placeholder MapView with real Mapbox GL implementation
  - Purple markers for pickup locations (#6d28d9)
  - Red markers for dropoff locations (#ef4444)
  - Auto-fit bounds with padding when both markers present
  - Navigation controls and geolocation support
  - **Graceful fallback UI** for WebGL-unsupported environments (e.g., Playwright tests)
  
- ✅ **Authentication Flow**: Fixed post-registration redirect
  - Added useEffect in App.tsx to auto-navigate to "/" after successful auth
  - Eliminates 404 errors after registration/login
  
- ✅ **Driver Location Handling**: Fixed driver matching for new drivers
  - DriverHome always sends fallback location (SF: 37.7749, -122.4194) if geolocation unavailable
  - DriverProfile upsert pattern ensures drivers can go online even without GPS
  - Updated seeded drivers' lastSeenAt timestamps for testing
  
- ✅ **Database State**: 4 seeded drivers online and ready for ride matching
  - All drivers have valid coordinates and fresh timestamps
  - Ride assignment working correctly with driver matching algorithm

- ✅ **Socket.IO**: Real-time events functional
  - ride:newRequest notifications to drivers
  - message:send/received for chat
  - driver:updateStatus for online/offline toggles

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript
- Vite for build tooling and development server
- Wouter for client-side routing
- TanStack Query (React Query) for server state management
- Socket.IO client for real-time communication

**UI Framework:**
- Tailwind CSS with custom dark mode theme
- Radix UI primitives for accessible components
- shadcn/ui component library (New York style)
- Custom glassmorphism effects with backdrop-blur
- Mobile-first responsive design with breakpoint at 768px

**State Management Strategy:**
- React Query for API data fetching and caching
- Local React state for UI-specific concerns
- Socket.IO event listeners for real-time updates
- Custom `useAuth` hook for authentication state

**Design System:**
- HSL-based color system with CSS custom properties
- Consistent spacing using Tailwind's spacing scale (2, 4, 6, 8, 12, 16)
- Elevation system using shadows and backdrop blur
- Typography hierarchy from Inter font family
- Component variants using class-variance-authority

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js REST API
- TypeScript throughout the backend
- Prisma ORM for database operations
- Socket.IO server for WebSocket connections

**API Design:**
- RESTful endpoints under `/api` prefix
- JWT-based authentication with Bearer tokens
- HTTP-only cookies for refresh tokens
- Request/response logging middleware
- CORS enabled with credentials support

**Authentication Flow:**
1. User registers/logs in via `/api/auth` endpoints
2. Server issues short-lived access token (15 minutes) and long-lived refresh token (7 days)
3. Access token stored in localStorage, refresh token in httpOnly cookie
4. Axios interceptor automatically refreshes expired tokens
5. Socket.IO connections authenticated via token in handshake

**Real-Time Architecture:**
- Socket.IO server integrated with HTTP server
- User-specific rooms (`user:{userId}`)
- Ride-specific rooms for grouped updates
- Event-based communication for ride status changes
- Message broadcasting for chat functionality

**Geolocation System:**
- Haversine formula for distance calculations between coordinates
- Bounding box queries for efficient nearby driver lookup
- 5km search radius for driver matching
- Location updates tracked with timestamps

**Pricing Engine:**
- Base fare: $3.00
- Per-kilometer rate: $1.50
- Minimum fare: $5.00
- Price calculated server-side before ride creation

### Data Storage

**Database:**
- Prisma ORM configured for PostgreSQL (via Neon)
- Drizzle Kit also present for migrations (dual ORM setup)
- Schema includes: Users, RiderProfiles, DriverProfiles, Rides, Messages

**Database Schema Design:**

*User Model:*
- Supports multiple roles (RIDER, DRIVER, BOTH)
- Password hashing with bcrypt
- Related profiles for rider and driver data
- Email as unique identifier

*RiderProfile:*
- Linked to User model
- Tracks ride history

*DriverProfile:*
- Vehicle information (model, color, plate)
- Current location (lat/lng) with timestamp
- Online status flag
- Rating system

*Ride Model:*
- Status field: REQUESTED → DRIVER_ASSIGNED → EN_ROUTE_PICKUP → IN_PROGRESS → COMPLETED/CANCELLED
- Pickup and dropoff coordinates with optional addresses
- Distance and price stored in cents
- References to rider and driver users

*Message Model:*
- Ride-scoped chat messages
- Sender and recipient tracking
- Timestamp for ordering

### External Dependencies

**Third-Party Services:**
- **Mapbox GL JS**: Map rendering and visualization (requires `VITE_MAPBOX_TOKEN`)
- **Neon Database**: Serverless PostgreSQL hosting (requires `DATABASE_URL`)

**Key NPM Packages:**
- `@prisma/client` + `drizzle-orm`: Database ORMs
- `socket.io` + `socket.io-client`: WebSocket communication
- `bcrypt`: Password hashing
- `jsonwebtoken`: JWT token generation/verification
- `axios`: HTTP client with interceptors
- `zod`: Runtime schema validation
- `@tanstack/react-query`: Server state management
- `@radix-ui/*`: Headless UI primitives
- `tailwindcss`: Utility-first CSS framework
- `wouter`: Lightweight routing library

**Development Tools:**
- `vite`: Frontend build tool and dev server
- `tsx`: TypeScript execution for development
- `esbuild`: Production backend bundling
- Replit-specific plugins for cartographer and dev banner

**Environment Variables Required:**
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT signing (defaults provided for development)
- `VITE_MAPBOX_TOKEN`: Mapbox API token for map rendering
- `NODE_ENV`: Environment flag (development/production)