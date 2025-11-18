import { z } from "zod";
import type { User, RiderProfile, DriverProfile, Ride, Message, UserRole, RideStatus } from "@prisma/client";

// Export Prisma types for use in frontend and backend
export type { User, RiderProfile, DriverProfile, Ride, Message, UserRole, RideStatus };

// Zod schemas for validation
export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  role: z.enum(['RIDER', 'DRIVER', 'BOTH']).optional().default('RIDER')
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export const rideRequestSchema = z.object({
  pickupLat: z.number(),
  pickupLng: z.number(),
  pickupAddr: z.string().optional(),
  dropoffLat: z.number(),
  dropoffLng: z.number(),
  dropoffAddr: z.string().optional()
});

export const messageSchema = z.object({
  rideId: z.string().uuid(),
  text: z.string().min(1).max(500)
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RideRequestInput = z.infer<typeof rideRequestSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
