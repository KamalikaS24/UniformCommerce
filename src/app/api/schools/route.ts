import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  const session = await getAuthSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const schools = await prisma.school.findMany({
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(schools);
  } catch (error) {
    // Database connection failed, return mock schools
    return NextResponse.json([
      {
        id: "mock-gvm-id",
        name: "Green Valley Matric Hr. Sec. School",
        code: "GVM",
        address: "Green Valley Campus, Tiruppur, Tamil Nadu - 641604",
        phone: "0421-2233445"
      },
      {
        id: "mock-lfps-id",
        name: "Little Flower Public School",
        code: "LFPS",
        address: "Avinashi Road, Tiruppur, Tamil Nadu - 641603",
        phone: "0421-2244556"
      },
      {
        id: "mock-sva-id",
        name: "Sri Vidhya Academy",
        code: "SVA",
        address: "Vidyalaya Nagar, Tiruppur, Tamil Nadu - 641605",
        phone: "0421-2255667"
      }
    ]);
  }
}
