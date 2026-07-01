import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const studentSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  admissionNumber: z.string().min(3, 'Admission number is required'),
  class: z.string().min(1, 'Class is required'),
  section: z.string().min(1, 'Section is required'),
  gender: z.enum(['MALE', 'FEMALE']),
  parentName: z.string().min(2, 'Parent name is required'),
  phone: z.string().regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  height: z.coerce.number().optional().nullable(),
  weight: z.coerce.number().optional().nullable(),
  remarks: z.string().optional().nullable(),
});

export const measurementFormSchema = z.object({
  // Shirt measurements
  chest: z.coerce.number().optional().nullable(),
  waist: z.coerce.number().optional().nullable(),
  shoulder: z.coerce.number().optional().nullable(),
  sleeveLength: z.coerce.number().optional().nullable(),
  shirtLength: z.coerce.number().optional().nullable(),
  neck: z.coerce.number().optional().nullable(),
  // Pant measurements
  hip: z.coerce.number().optional().nullable(),
  rise: z.coerce.number().optional().nullable(),
  thigh: z.coerce.number().optional().nullable(),
  knee: z.coerce.number().optional().nullable(),
  bottom: z.coerce.number().optional().nullable(),
  inseam: z.coerce.number().optional().nullable(),
  outseam: z.coerce.number().optional().nullable(),
  pantLength: z.coerce.number().optional().nullable(),
  // Skirt measurements
  skirtLength: z.coerce.number().optional().nullable(),
  // Blazer measurements
  blazerLength: z.coerce.number().optional().nullable(),
  // Shoes
  shoeSize: z.coerce.number().optional().nullable(),
  // Notes
  additionalNotes: z.string().optional().nullable(),
  tailorNotes: z.string().optional().nullable(),
});

export const orderItemSchema = z.object({
  uniformType: z.string().min(1, 'Uniform type is required'),
  quantity: z.number().int().min(1).default(1),
  measurementMode: z.enum(['SIZE', 'MANUAL']),
  size: z.string().optional().nullable(),
  measurement: measurementFormSchema.optional().nullable(),
});

export const orderSubmissionSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  items: z.array(orderItemSchema).min(1, 'At least one item must be added'),
});
