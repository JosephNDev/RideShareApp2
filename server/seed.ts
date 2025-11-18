import prisma from './lib/prisma';
import bcrypt from 'bcrypt';

async function seedDriver() {
  try {
    // Check if driver exists
    const existing = await prisma.user.findFirst({
      where: { email: 'driver.test@rideshare.com' }
    });

    if (existing) {
      console.log('Test driver already exists:', existing.email);
      // Update driver to be online
      await prisma.driverProfile.update({
        where: { userId: existing.id },
        data: {
          isOnline: true,
          lastLat: 37.7749,
          lastLng: -122.4194,
          lastSeenAt: new Date()
        }
      });
      console.log('✅ Driver is now online at San Francisco');
      return;
    }

    // Create new test driver
    const passwordHash = await bcrypt.hash('password123', 10);
    
    const driver = await prisma.user.create({
      data: {
        email: 'driver.test@rideshare.com',
        name: 'Test Driver (Seed)',
        passwordHash,
        role: 'DRIVER',
        driverProfile: {
          create: {
            isOnline: true,
            lastLat: 37.7749,  // San Francisco
            lastLng: -122.4194,
            lastSeenAt: new Date(),
            carModel: 'Toyota Camry',
            carColor: 'Black',
            carPlate: 'ABC-1234',
            rating: 4.8
          }
        }
      },
      include: {
        driverProfile: true
      }
    });
    
    console.log('✅ Created test driver:', driver.email);
    console.log('   ID:', driver.id);
    console.log('   Location: SF (37.7749, -122.4194)');
    console.log('   Status: ONLINE');
  } catch (error) {
    console.error('❌ Error seeding driver:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedDriver();
