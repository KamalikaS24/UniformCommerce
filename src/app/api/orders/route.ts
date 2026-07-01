import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { orderSubmissionSchema } from '@/lib/validations';

export async function GET(req: Request) {
  const session = await getAuthSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const schoolId = searchParams.get('schoolId') || ((session.user as any).role === 'TEACHER' ? (session.user as any).schoolId : undefined);

  if (!(global as any).mockOrders) {
    (global as any).mockOrders = [];
  }

  try {
    const filters: any = {};
    if (status) filters.status = status;
    if (schoolId) filters.schoolId = schoolId;

    const orders = await prisma.order.findMany({
      where: filters,
      orderBy: { createdAt: 'desc' },
      include: {
        school: true,
        teacher: { select: { name: true, email: true } },
        orderItems: {
          include: {
            student: true,
            measurement: true,
          }
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    return NextResponse.json(orders);
  } catch (error) {
    let result = (global as any).mockOrders;
    if (status) result = result.filter((o: any) => o.status === status);
    if (schoolId) result = result.filter((o: any) => o.schoolId === schoolId);
    return NextResponse.json(result);
  }
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session || !session.user || (session.user as any).role !== 'TEACHER') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const schoolId = (session.user as any).schoolId;
  if (!schoolId) {
    return NextResponse.json({ error: 'Please select a school first' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const validatedData = orderSubmissionSchema.parse(body);

    try {
      const order = await prisma.$transaction(async (tx) => {
        const dbOrder = await tx.order.create({
          data: {
            schoolId,
            teacherId: (session.user as any).id,
            status: 'PENDING',
          }
        });

        await tx.statusHistory.create({
          data: {
            orderId: dbOrder.id,
            status: 'PENDING',
            changedById: (session.user as any).id,
            notes: 'Order submitted by teacher',
          }
        });

        for (const item of validatedData.items) {
          let measurementId: string | undefined = undefined;

          if (item.measurementMode === 'MANUAL' && item.measurement) {
            const dbMeasurement = await tx.measurement.create({
              data: {
                chest: item.measurement.chest,
                waist: item.measurement.waist,
                shoulder: item.measurement.shoulder,
                sleeveLength: item.measurement.sleeveLength,
                shirtLength: item.measurement.shirtLength,
                neck: item.measurement.neck,
                hip: item.measurement.hip,
                rise: item.measurement.rise,
                thigh: item.measurement.thigh,
                knee: item.measurement.knee,
                bottom: item.measurement.bottom,
                inseam: item.measurement.inseam,
                outseam: item.measurement.outseam,
                pantLength: item.measurement.pantLength,
                skirtLength: item.measurement.skirtLength,
                blazerLength: item.measurement.blazerLength,
                shoeSize: item.measurement.shoeSize,
                additionalNotes: item.measurement.additionalNotes,
                tailorNotes: item.measurement.tailorNotes,
              }
            });
            measurementId = dbMeasurement.id;
          }

          await tx.orderItem.create({
            data: {
              orderId: dbOrder.id,
              studentId: validatedData.studentId,
              uniformType: item.uniformType,
              quantity: item.quantity,
              measurementMode: item.measurementMode,
              size: item.size,
              measurementId,
            }
          });
        }

        return dbOrder;
      });

      return NextResponse.json(order);
    } catch (dbError) {
      // Mock Order creation
      const mockOrderId = `mock-order-${Date.now()}`;
      const mockItems = validatedData.items.map((item: any) => ({
        id: `mock-item-${Date.now()}`,
        uniformType: item.uniformType,
        quantity: item.quantity,
        measurementMode: item.measurementMode,
        size: item.size || null,
        measurement: item.measurementMode === 'MANUAL' ? item.measurement : null,
        student: ((global as any).mockStudents || []).find((s: any) => s.id === validatedData.studentId) || {
          name: "Sample Student",
          studentId: "GVM202600001",
          admissionNumber: "ADM001",
          class: "VI",
          section: "A",
          gender: "MALE"
        }
      }));

      const newMockOrder = {
        id: mockOrderId,
        schoolId,
        school: { name: (session.user as any).schoolName || "Green Valley Matric Hr. Sec. School" },
        teacher: { name: session.user.name, email: session.user.email },
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        orderItems: mockItems,
        statusHistory: [{
          id: `mock-history-${Date.now()}`,
          status: 'PENDING',
          notes: 'Order submitted by teacher',
          createdAt: new Date().toISOString()
        }]
      };

      if (!(global as any).mockOrders) {
        (global as any).mockOrders = [];
      }
      (global as any).mockOrders.push(newMockOrder);
      return NextResponse.json(newMockOrder);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Validation error' }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  const session = await getAuthSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { orderId, status, notes } = await req.json();

    if (!session.user || ((session.user as any).role !== 'VENDOR' && (session.user as any).role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Restricted access' }, { status: 403 });
    }

    try {
      const order = await prisma.$transaction(async (tx) => {
        const updatedOrder = await tx.order.update({
          where: { id: orderId },
          data: { status }
        });

        await tx.statusHistory.create({
          data: {
            orderId,
            status,
            changedById: (session.user as any).id,
            notes: notes || `Status updated to ${status}`,
          }
        });

        return updatedOrder;
      });

      return NextResponse.json(order);
    } catch (dbError) {
      // Mock order update
      if ((global as any).mockOrders) {
        const idx = (global as any).mockOrders.findIndex((o: any) => o.id === orderId);
        if (idx > -1) {
          (global as any).mockOrders[idx].status = status;
          (global as any).mockOrders[idx].statusHistory.unshift({
            id: `mock-history-${Date.now()}`,
            status,
            notes: notes || `Status updated to ${status}`,
            createdAt: new Date().toISOString()
          });
          return NextResponse.json((global as any).mockOrders[idx]);
        }
      }
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update order status' }, { status: 500 });
  }
}
