import { Router } from 'express';
import prisma from '../lib/prisma';
import { requireAuth, type AuthRequest } from '../middleware/requireAuth';
import { rideRequestSchema } from '@shared/schema';
import { calculateDistance, getBoundingBox } from '../lib/geo';
import { calculatePrice } from '../lib/pricing';

const router = Router();

// Store io instance
let io: any = null;
export function setSocketIO(socketIO: any) {
  io = socketIO;
}

// POST /api/rides/request - Request a new ride
router.post('/request', requireAuth, async (req: AuthRequest, res) => {
  try {
    // Validate input
    const validatedData = rideRequestSchema.parse(req.body);
    
    // Calculate distance
    const distanceKm = calculateDistance(
      validatedData.pickupLat,
      validatedData.pickupLng,
      validatedData.dropoffLat,
      validatedData.dropoffLng
    );
    
    // Calculate price
    const priceCents = calculatePrice(distanceKm);
    
    // Find nearest online driver within 5km
    const bbox = getBoundingBox(validatedData.pickupLat, validatedData.pickupLng, 5);
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000); // 1 hour window for MVP
    
    console.log('Searching for drivers near:', validatedData.pickupLat, validatedData.pickupLng);
    console.log('Bounding box:', bbox);
    
    const nearbyDrivers = await prisma.driverProfile.findMany({
      where: {
        isOnline: true,
        lastLat: {
          gte: bbox.minLat,
          lte: bbox.maxLat
        },
        lastLng: {
          gte: bbox.minLng,
          lte: bbox.maxLng
        },
        lastSeenAt: {
          gte: oneHourAgo // Changed from 1 minute to 1 hour for MVP
        }
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      }
    });
    
    console.log(`Found ${nearbyDrivers.length} nearby drivers`);
    
    if (nearbyDrivers.length === 0) {
      return res.status(404).json({ 
        error: 'No available drivers nearby',
        message: 'Please try again in a few moments'
      });
    }
    
    // Find closest driver using haversine distance
    let closestDriver = nearbyDrivers[0];
    let minDistance = calculateDistance(
      validatedData.pickupLat,
      validatedData.pickupLng,
      closestDriver.lastLat!,
      closestDriver.lastLng!
    );
    
    for (const driver of nearbyDrivers.slice(1)) {
      const distance = calculateDistance(
        validatedData.pickupLat,
        validatedData.pickupLng,
        driver.lastLat!,
        driver.lastLng!
      );
      if (distance < minDistance) {
        minDistance = distance;
        closestDriver = driver;
      }
    }
    
    // Create ride with assigned driver in a transaction
    const ride = await prisma.$transaction(async (tx) => {
      // Mark driver as offline/busy
      await tx.driverProfile.update({
        where: { userId: closestDriver.userId },
        data: { isOnline: false }
      });

      // Create the ride
      const newRide = await tx.ride.create({
        data: {
          riderId: req.user!.userId,
          driverId: closestDriver.userId,
          status: 'DRIVER_ASSIGNED',
          pickupLat: validatedData.pickupLat,
          pickupLng: validatedData.pickupLng,
          pickupAddr: validatedData.pickupAddr,
          dropoffLat: validatedData.dropoffLat,
          dropoffLng: validatedData.dropoffLng,
          dropoffAddr: validatedData.dropoffAddr,
          distanceKm,
          priceCents
        },
        include: {
          driver: {
            select: {
              id: true,
              name: true,
              email: true,
              driverProfile: {
                select: {
                  carModel: true,
                  carColor: true,
                  carPlate: true,
                  rating: true
                }
              }
            }
          },
          rider: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });

      return newRide;
    });

    // Emit socket event to notify driver
    if (io) {
      io.to(`user:${ride.driverId}`).emit('ride:newRequest', ride);
      io.to(`user:${ride.riderId}`).emit('ride:statusUpdated', ride);
      console.log(`✅ Ride ${ride.id} assigned to driver ${ride.driver?.name}`);
    }
    
    res.status(201).json({
      ride,
      message: 'Driver assigned successfully'
    });
  } catch (error: any) {
    console.error('Ride request error:', error);
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: 'Invalid input data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to request ride' });
  }
});

// GET /api/rides/:id - Get ride details
router.get('/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const ride = await prisma.ride.findUnique({
      where: { id },
      include: {
        driver: {
          select: {
            id: true,
            name: true,
            email: true,
            driverProfile: {
              select: {
                carModel: true,
                carColor: true,
                carPlate: true,
                rating: true,
                lastLat: true,
                lastLng: true
              }
            }
          }
        },
        rider: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        messages: {
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          orderBy: {
            createdAt: 'asc'
          }
        }
      }
    });
    
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }
    
    // Verify user is either the rider or driver
    if (ride.riderId !== req.user!.userId && ride.driverId !== req.user!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    res.json({ ride });
  } catch (error) {
    console.error('Get ride error:', error);
    res.status(500).json({ error: 'Failed to fetch ride' });
  }
});

// GET /api/rides/active - Get user's active rides
router.get('/active/list', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rides = await prisma.ride.findMany({
      where: {
        OR: [
          { riderId: req.user!.userId },
          { driverId: req.user!.userId }
        ],
        status: {
          in: ['REQUESTED', 'DRIVER_ASSIGNED', 'EN_ROUTE_PICKUP', 'IN_PROGRESS']
        }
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
        },
        rider: {
          select: {
            id: true,
            name: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    res.json({ rides });
  } catch (error) {
    console.error('Get active rides error:', error);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
});

// PATCH /api/rides/:id/status - Update ride status (driver only)
router.patch('/:id/status', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const ride = await prisma.ride.findUnique({
      where: { id }
    });
    
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }
    
    // Verify user is the driver
    if (ride.driverId !== req.user!.userId) {
      return res.status(403).json({ error: 'Only the driver can update ride status' });
    }
    
    const updatedRide = await prisma.ride.update({
      where: { id },
      data: { 
        status,
        ...(status === 'COMPLETED' ? { completedAt: new Date() } : {})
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
        },
        rider: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
    
    res.json({ ride: updatedRide });
  } catch (error) {
    console.error('Update ride status error:', error);
    res.status(500).json({ error: 'Failed to update ride status' });
  }
});

// PATCH /api/rides/:id/cancel - Cancel ride
router.patch('/:id/cancel', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    
    const ride = await prisma.ride.findUnique({
      where: { id }
    });
    
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }
    
    // Verify user is the rider or driver
    if (ride.riderId !== req.user!.userId && ride.driverId !== req.user!.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const updatedRide = await prisma.ride.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });
    
    res.json({ ride: updatedRide });
  } catch (error) {
    console.error('Cancel ride error:', error);
    res.status(500).json({ error: 'Failed to cancel ride' });
  }
});

export default router;
