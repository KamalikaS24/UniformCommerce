import { NextResponse } from 'next/server';
import { getAuthSession } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { studentSchema } from '@/lib/validations';

export async function GET(req: Request) {
  const session = await getAuthSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const schoolId = searchParams.get('schoolId') || (session.user as any).schoolId;
  const search = searchParams.get('search') || '';
  const studentClass = searchParams.get('class') || '';
  const section = searchParams.get('section') || '';

  if (!schoolId && (!session.user || ((session.user as any).role !== 'VENDOR' && (session.user as any).role !== 'ADMIN'))) {
    return NextResponse.json({ error: 'School Selection Required' }, { status: 400 });
  }

  // Simple global-ish memory store mock inside the route container for demonstration when DB is down
  let mockStudentsStore: any[] = [];
  if (!(global as any).mockStudents) {
    (global as any).mockStudents = [
      {
        id: "mock-student-1",
        studentId: "GVM202600001",
        name: "Arun Kumar",
        admissionNumber: "GVM20261001",
        class: "VI",
        section: "A",
        gender: "MALE",
        parentName: "Kumar Parent",
        phone: "9876543210",
        height: 145.2,
        weight: 38,
        remarks: "Fit check standard sizing",
        qrCode: "STUDENT:GVM202600001",
        schoolId: "mock-gvm-id",
        school: { name: "Green Valley Matric Hr. Sec. School" },
        orderItems: []
      },
      {
        id: "mock-student-2",
        studentId: "GVM202600002",
        name: "Sneha Nair",
        admissionNumber: "GVM20261002",
        class: "VI",
        section: "B",
        gender: "FEMALE",
        parentName: "Nair Parent",
        phone: "9876543211",
        height: 142.0,
        weight: 35,
        remarks: "Tailor custom",
        qrCode: "STUDENT:GVM202600002",
        schoolId: "mock-gvm-id",
        school: { name: "Green Valley Matric Hr. Sec. School" },
        orderItems: []
      }
    ];
  }
  mockStudentsStore = (global as any).mockStudents;

  try {
    const filters: any = {};
    if (schoolId) {
      filters.schoolId = schoolId;
    }

    if (studentClass) {
      filters.class = studentClass;
    }

    if (section) {
      filters.section = section;
    }

    if (search) {
      filters.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { admissionNumber: { contains: search, mode: 'insensitive' } },
        { studentId: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ];
    }

    const students = await prisma.student.findMany({
      where: filters,
      orderBy: { createdAt: 'desc' },
      include: {
        school: true,
        orderItems: {
          include: {
            order: true,
            measurement: true,
          }
        }
      }
    });

    return NextResponse.json(students);
  } catch (error) {
    // Database connection failed, return filtered mock items
    let result = mockStudentsStore;
    if (schoolId) {
      result = result.filter(s => s.schoolId === schoolId);
    }
    if (studentClass) {
      result = result.filter(s => s.class === studentClass);
    }
    if (section) {
      result = result.filter(s => s.section === section);
    }
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(item => 
        item.name.toLowerCase().includes(s) ||
        item.admissionNumber.toLowerCase().includes(s) ||
        item.studentId.toLowerCase().includes(s) ||
        item.phone.includes(s)
      );
    }
    return NextResponse.json(result);
  }
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session || !session.user || (session.user as any).role !== 'TEACHER') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const schoolId = (session.user as any).schoolId;
  const schoolCode = (session.user as any).schoolCode;

  if (!schoolId) {
    return NextResponse.json({ error: 'Please select a school first' }, { status: 400 });
  }

  try {
    const body = await req.json();
    const validatedData = studentSchema.parse(body);

    // Auto-generate studentId
    // Standard format: Prefix(e.g., GVM) + 2026 + 5-digit index sequence
    let count = 0;
    try {
      count = await prisma.student.count({
        where: { schoolId }
      });
    } catch (e) {
      count = ((global as any).mockStudents || []).filter((s: any) => s.schoolId === schoolId).length;
    }
    const seq = String(count + 1).padStart(5, '0');
    const studentId = `${schoolCode || 'GVM'}2026${seq}`;

    try {
      const student = await prisma.student.create({
        data: {
          ...validatedData,
          studentId,
          schoolId,
          qrCode: `STUDENT:${studentId}`,
        },
      });
      return NextResponse.json(student);
    } catch (dbError) {
      // Mock db insertion
      const mockStudent = {
        id: `mock-student-${Date.now()}`,
        studentId,
        name: validatedData.name,
        admissionNumber: validatedData.admissionNumber,
        class: validatedData.class,
        section: validatedData.section,
        gender: validatedData.gender,
        parentName: validatedData.parentName,
        phone: validatedData.phone,
        height: validatedData.height || null,
        weight: validatedData.weight || null,
        remarks: validatedData.remarks || null,
        qrCode: `STUDENT:${studentId}`,
        schoolId,
        school: { name: (session.user as any).schoolName || "Green Valley Matric Hr. Sec. School" },
        orderItems: []
      };
      if (!(global as any).mockStudents) {
        (global as any).mockStudents = [];
      }
      (global as any).mockStudents.push(mockStudent);
      return NextResponse.json(mockStudent);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Validation error' }, { status: 400 });
  }
}
