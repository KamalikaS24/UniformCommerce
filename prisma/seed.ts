import { PrismaClient, Role, OrderStatus, MeasurementMode } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean tables
  await prisma.statusHistory.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.measurement.deleteMany();
  await prisma.order.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();
  await prisma.school.deleteMany();

  // Create Schools
  const school1 = await prisma.school.create({
    data: {
      name: 'Green Valley Matric Hr. Sec. School',
      code: 'GVM',
      address: 'Green Valley Campus, Tiruppur, Tamil Nadu - 641604',
      phone: '0421-2233445',
    },
  });

  const school2 = await prisma.school.create({
    data: {
      name: 'Little Flower Public School',
      code: 'LFPS',
      address: 'Avinashi Road, Tiruppur, Tamil Nadu - 641603',
      phone: '0421-2244556',
    },
  });

  const school3 = await prisma.school.create({
    data: {
      name: 'Sri Vidhya Academy',
      code: 'SVA',
      address: 'Vidyalaya Nagar, Tiruppur, Tamil Nadu - 641605',
      phone: '0421-2255667',
    },
  });

  console.log('Schools seeded');

  // Create Users
  // Vendor Admin
  const vendor = await prisma.user.create({
    data: {
      email: 'vendor@uniforms.com',
      password: 'password123', // Demo uses plain text, or bcrypt if you parse
      name: 'Tiruppur Uniforms Admin',
      role: Role.VENDOR,
    },
  });

  // Admin User
  const admin = await prisma.user.create({
    data: {
      email: 'admin@uniforms.com',
      password: 'password123',
      name: 'System Admin',
      role: Role.ADMIN,
    },
  });

  // Teacher Users for each school
  const teacher1 = await prisma.user.create({
    data: {
      email: 'teacher.gvm@school.com',
      password: 'password123',
      name: 'Sarah Connor (GVM)',
      role: Role.TEACHER,
      schoolId: school1.id,
    },
  });

  const teacher2 = await prisma.user.create({
    data: {
      email: 'teacher.lfps@school.com',
      password: 'password123',
      name: 'John Doe (LFPS)',
      role: Role.TEACHER,
      schoolId: school2.id,
    },
  });

  const teacher3 = await prisma.user.create({
    data: {
      email: 'teacher.sva@school.com',
      password: 'password123',
      name: 'Priya Raj (SVA)',
      role: Role.TEACHER,
      schoolId: school3.id,
    },
  });

  console.log('Users seeded');

  // Seed Students & Orders
  const schools = [
    { school: school1, teacher: teacher1, prefix: 'GVM' },
    { school: school2, teacher: teacher2, prefix: 'LFPS' },
    { school: school3, teacher: teacher3, prefix: 'SVA' }
  ];

  const firstNames = ['Arun', 'Aditya', 'Rohan', 'Sneha', 'Ananya', 'Vijay', 'Karthik', 'Divya', 'Siddharth', 'Meera'];
  const lastNames = ['Kumar', 'Sharma', 'Rajan', 'Devi', 'Nair', 'Patel', 'Krishnan', 'Pillai', 'Rao', 'Murthy'];
  const classes = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const sections = ['A', 'B', 'C'];
  const genders = ['MALE', 'FEMALE'];

  for (const item of schools) {
    console.log(`Seeding students for ${item.school.name}...`);
    for (let i = 1; i <= 10; i++) {
      const gender = genders[Math.floor(Math.random() * genders.length)];
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const studentName = `${firstName} ${lastName}`;
      const admNo = `${item.prefix}2026${String(1000 + i)}`;
      const studentId = `${item.prefix}2026${String(i).padStart(5, '0')}`;
      const studentClass = classes[Math.floor(Math.random() * classes.length)];
      const section = sections[Math.floor(Math.random() * sections.length)];

      const student = await prisma.student.create({
        data: {
          studentId,
          name: studentName,
          admissionNumber: admNo,
          class: studentClass,
          section,
          gender,
          parentName: `${lastName} Parent`,
          phone: `98765${String(10000 + Math.floor(Math.random() * 90000))}`,
          height: 110 + Math.random() * 50,
          weight: 20 + Math.random() * 30,
          remarks: 'No remarks',
          qrCode: `STUDENT:${studentId}`,
          schoolId: item.school.id,
        },
      });

      // Let's create an order for some students
      if (i % 2 === 0) {
        const orderStatus = [
          OrderStatus.PENDING,
          OrderStatus.MEASUREMENT_VERIFIED,
          OrderStatus.CUTTING,
          OrderStatus.STITCHING,
          OrderStatus.QUALITY_CHECK,
          OrderStatus.READY,
          OrderStatus.DELIVERED,
        ][i % 7];

        const order = await prisma.order.create({
          data: {
            schoolId: item.school.id,
            teacherId: item.teacher.id,
            status: orderStatus,
          },
        });

        // Add Status History
        await prisma.statusHistory.create({
          data: {
            orderId: order.id,
            status: orderStatus,
            changedById: orderStatus === OrderStatus.PENDING ? item.teacher.id : vendor.id,
            notes: 'Initial seed entry status',
          },
        });

        // Add 1 or 2 items
        const hasManual = i % 4 === 0;

        if (hasManual) {
          const measurement = await prisma.measurement.create({
            data: {
              chest: 32.5,
              waist: 28.0,
              shoulder: 14.0,
              sleeveLength: 8.5,
              shirtLength: 22.0,
              neck: 12.0,
              tailorNotes: 'Ensure regular fit',
            },
          });

          await prisma.orderItem.create({
            data: {
              orderId: order.id,
              studentId: student.id,
              uniformType: 'HALF_SLEEVE_SHIRT',
              quantity: 1,
              measurementMode: MeasurementMode.MANUAL,
              measurementId: measurement.id,
            },
          });
        } else {
          await prisma.orderItem.create({
            data: {
              orderId: order.id,
              studentId: student.id,
              uniformType: 'HALF_SLEEVE_SHIRT',
              quantity: 2,
              measurementMode: MeasurementMode.SIZE,
              size: '30',
            },
          });
        }
      }
    }
  }

  console.log('Database seed finished successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
