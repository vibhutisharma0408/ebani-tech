import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import { jwtVerify } from 'jose';

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretkey_change_me');

async function getAuthUser(req: Request) {
  const token = req.headers.get('cookie')?.split('token=')[1]?.split(';')[0];
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload as { userId: string, role: string };
  } catch (e) {
    return null;
  }
}

export async function GET(req: Request) {
  await connectToDatabase();
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || (authUser.role !== 'admin' && authUser.role !== 'super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    let query = { role: 'user' } as any;
    
    // Admins can only see users created by them
    if (authUser.role === 'admin') {
      query.createdBy = authUser.userId;
    }

    const users = await User.find(query).select('-password').populate('createdBy', 'name email').sort({ createdAt: -1 });

    return NextResponse.json(users, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  await connectToDatabase();
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || (authUser.role !== 'admin' && authUser.role !== 'super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { name, email, phone, password, adminId } = await req.json();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Determine creator
    const targetAdminId = authUser.role === 'super_admin' ? (adminId || authUser.userId) : authUser.userId;

    const user = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'user',
      createdBy: targetAdminId,
    });

    const userObj = user.toObject();
    delete userObj.password;

    return NextResponse.json({ message: 'User created successfully', user: userObj }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
