import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test drivers around San Francisco
  const driversData = [
    {
      name: 'Michael Chen',
      email: 'michael.chen@driver.com',
      lat: 37.7749,
      lng: -122.4194,
      carModel: 'Toyota Camry',
      carColor: 'Silver',
      carPlate: 'ABC-1234',
      rating: 4.9
    },
    {
      name: 'Sarah Martinez',
      email: 'sarah.martinez@driver.com',
      lat: 37.7849,
      lng: -122.4094,
      carModel: 'Honda Accord',
      carColor: 'Black',
      carPlate: 'XYZ-5678',
      rating: 4.8
    },
    {
      name: 'David Kim',
      email: 'david.kim@driver.com',
      lat: 37.7649,
      lng: -122.4294,
      carModel: 'Tesla Model 3',
      carColor: 'White',
      carPlate: 'TES-9012',
      rating: 5.0
    }
  ];

  const password = await bcrypt.hash('driver123', 10);

  for (const driverData of driversData) {
    const user = await prisma.user.upsert({
      where: { email: driverData.email },
      update: {},
      create: {
        email: driverData.email,
        name: driverData.name,
        passwordHash: password,
        role: 'BOTH', // Can be both rider and driver
        driverProfile: {
          create: {
            isOnline: true,
            lastLat: driverData.lat,
            lastLng: driverData.lng,
            lastSeenAt: new Date(),
            carModel: driverData.carModel,
            carColor: driverData.carColor,
            carPlate: driverData.carPlate,
            rating: driverData.rating
          }
        }
      }
    });
    console.log(`✅ Created driver: ${user.name} (${user.email})`);
  }

  // Create a test rider
  const riderUser = await prisma.user.upsert({
    where: { email: 'sarah.johnson@rider.com' },
    update: {},
    create: {
      email: 'sarah.johnson@rider.com',
      name: 'Sarah Johnson',
      passwordHash: await bcrypt.hash('rider123', 10),
      role: 'RIDER',
      riderProfile: {
        create: {}
      }
    }
  });
  console.log(`✅ Created rider: ${riderUser.name} (${riderUser.email})`);

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
