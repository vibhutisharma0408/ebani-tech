import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(req: Request) {
  try {
    await connectToDatabase();
    
    // Check if any super admin exists
    const superAdminExists = await User.findOne({ role: 'super_admin' });
    if (superAdminExists) {
      return NextResponse.json({ message: 'Super admin already exists' }, { status: 400 });
    }

    const { name, email, phone, password } = await req.json();

    const hashedPassword = await bcrypt.hash(password, 10);

    const superAdmin = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'super_admin'
    });

    return NextResponse.json({ message: 'Super admin created successfully', user: superAdmin }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
