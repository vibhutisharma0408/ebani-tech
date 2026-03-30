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

async function verifyPermission(authUser: { userId: string, role: string }, targetUser: any) {
  if (authUser.role === 'super_admin') return true;
  if (authUser.role === 'admin' && String(targetUser.createdBy) === authUser.userId) return true;
  return false;
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  await connectToDatabase();
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || (authUser.role !== 'admin' && authUser.role !== 'super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = params;
    const body = await req.json();

    const targetUser = await User.findOne({ _id: id, role: 'user' });
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!await verifyPermission(authUser, targetUser)) {
      return NextResponse.json({ error: 'Forbidden. You do not have permission to modify this user.' }, { status: 403 });
    }

    const updates: any = {};
    if (body.name) updates.name = body.name;
    if (body.phone) updates.phone = body.phone;
    if (body.email) updates.email = body.email;
    if (body.password) updates.password = await bcrypt.hash(body.password, 10);
    // Super Admins can re-assign createdBy to another admin
    if (authUser.role === 'super_admin' && body.adminId) updates.createdBy = body.adminId;

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true }
    ).select('-password');

    return NextResponse.json({ message: 'User updated successfully', user: updatedUser }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  await connectToDatabase();
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || (authUser.role !== 'admin' && authUser.role !== 'super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = params;

    const targetUser = await User.findOne({ _id: id, role: 'user' });
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!await verifyPermission(authUser, targetUser)) {
      return NextResponse.json({ error: 'Forbidden. You do not have permission to delete this user.' }, { status: 403 });
    }

    await User.findByIdAndDelete(id);

    return NextResponse.json({ message: 'User deleted successfully' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
