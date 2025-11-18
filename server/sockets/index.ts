import { Server as SocketIOServer } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { verifyToken } from '../lib/auth';
import prisma from '../lib/prisma';
import { messageSchema } from '@shared/schema';

interface AuthenticatedSocket {
  userId: string;
  email: string;
  role: string;
}

export function initializeSocketIO(httpServer: HTTPServer) {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: true,
      credentials: true
    }
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }
      
      const payload = verifyToken(token);
      
      // Attach user info to socket
      (socket as any).user = {
        userId: payload.userId,
        email: payload.email,
        role: payload.role
      };
      
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const user = (socket as any).user as AuthenticatedSocket;
    console.log(`✅ User connected: ${user.email} (${socket.id})`);
    
    // Join user's personal room
    socket.join(`user:${user.userId}`);
    
    // Handle driver going online/offline
    socket.on('driver:updateStatus', async (data: { isOnline: boolean; lat?: number; lng?: number }) => {
      try {
        // Try to update, or create if doesn't exist (upsert)
        await prisma.driverProfile.upsert({
          where: { userId: user.userId },
          update: {
            isOnline: data.isOnline,
            lastLat: data.lat,
            lastLng: data.lng,
            lastSeenAt: new Date()
          },
          create: {
            userId: user.userId,
            isOnline: data.isOnline,
            lastLat: data.lat,
            lastLng: data.lng,
            lastSeenAt: new Date()
          }
        });
        
        socket.emit('driver:statusUpdated', { success: true, ...data });
        console.log(`Driver ${user.email} is now ${data.isOnline ? 'online' : 'offline'}`);
      } catch (error) {
        console.error('Driver status update error:', error);
        socket.emit('error', { message: 'Failed to update status' });
      }
    });
    
    // Handle driver location updates
    socket.on('driver:updateLocation', async (data: { lat: number; lng: number }) => {
      try {
        await prisma.driverProfile.upsert({
          where: { userId: user.userId },
          update: {
            lastLat: data.lat,
            lastLng: data.lng,
            lastSeenAt: new Date()
          },
          create: {
            userId: user.userId,
            lastLat: data.lat,
            lastLng: data.lng,
            lastSeenAt: new Date()
          }
        });
      } catch (error) {
        console.error('Driver location update error:', error);
      }
    });
    
    // Handle joining ride room
    socket.on('ride:join', async (rideId: string) => {
      try {
        const ride = await prisma.ride.findUnique({
          where: { id: rideId }
        });
        
        if (!ride) {
          socket.emit('error', { message: 'Ride not found' });
          return;
        }
        
        // Verify user is part of this ride
        if (ride.riderId !== user.userId && ride.driverId !== user.userId) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }
        
        socket.join(`ride:${rideId}`);
        console.log(`User ${user.email} joined ride ${rideId}`);
      } catch (error) {
        console.error('Join ride error:', error);
        socket.emit('error', { message: 'Failed to join ride' });
      }
    });
    
    // Handle ride status updates
    socket.on('ride:updateStatus', async (data: { rideId: string; status: string }) => {
      try {
        const ride = await prisma.ride.findUnique({
          where: { id: data.rideId }
        });
        
        if (!ride || ride.driverId !== user.userId) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }
        
        const updatedRide = await prisma.ride.update({
          where: { id: data.rideId },
          data: { 
            status: data.status as any,
            ...(data.status === 'COMPLETED' ? { completedAt: new Date() } : {})
          },
          include: {
            driver: {
              select: {
                id: true,
                name: true,
                driverProfile: {
                  select: {
                    carModel: true,
                    carColor: true,
                    carPlate: true,
                    rating: true
                  }
                }
              }
            }
          }
        });
        
        // Emit to both rider and driver
        io.to(`ride:${data.rideId}`).emit('ride:statusUpdated', updatedRide);
        io.to(`user:${ride.riderId}`).emit('ride:statusUpdated', updatedRide);
        io.to(`user:${ride.driverId}`).emit('ride:statusUpdated', updatedRide);
        
        console.log(`Ride ${data.rideId} status updated to ${data.status}`);
      } catch (error) {
        console.error('Ride status update error:', error);
        socket.emit('error', { message: 'Failed to update ride status' });
      }
    });
    
    // Handle chat messages
    socket.on('message:send', async (data: { rideId: string; text: string }) => {
      try {
        // Validate message
        const validatedData = messageSchema.parse(data);
        
        // Verify user is part of this ride
        const ride = await prisma.ride.findUnique({
          where: { id: validatedData.rideId }
        });
        
        if (!ride || (ride.riderId !== user.userId && ride.driverId !== user.userId)) {
          socket.emit('error', { message: 'Access denied' });
          return;
        }
        
        // Create message
        const message = await prisma.message.create({
          data: {
            rideId: validatedData.rideId,
            senderId: user.userId,
            text: validatedData.text
          },
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          }
        });
        
        // Emit to ride room
        io.to(`ride:${validatedData.rideId}`).emit('message:received', message);
        
        // Also emit to both user rooms
        io.to(`user:${ride.riderId}`).emit('message:received', message);
        if (ride.driverId) {
          io.to(`user:${ride.driverId}`).emit('message:received', message);
        }
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });
    
    socket.on('disconnect', () => {
      console.log(`❌ User disconnected: ${user.email} (${socket.id})`);
    });
  });

  console.log('🔌 Socket.IO server initialized');
  return io;
}
