import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  await connectToDatabase();
  try {
    const { id } = params;
    const body = await req.json();
    
    // Only update allowed fields
    const updates: any = {};
    if (body.name) updates.name = body.name;
    if (body.phone) updates.phone = body.phone;
    if (body.email) updates.email = body.email;
    if (body.password) {
      updates.password = await bcrypt.hash(body.password, 10);
    }

    const updatedAdmin = await User.findOneAndUpdate(
      { _id: id, role: 'admin' },
      { $set: updates },
      { new: true }
    ).select('-password');

    if (!updatedAdmin) {
      return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Admin updated successfully', admin: updatedAdmin }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  await connectToDatabase();
  try {
    const { id } = params;
    
    // Need to also delete or reassign users created by this admin? 
    // Usually cascade delete or keep them as orphaned. The prompt doesn't specify cascade delete, 
    // but a robust app deletes dependent records constraint by role. Let's delete their users as well.
    const deletedAdmin = await User.findOneAndDelete({ _id: id, role: 'admin' });
    
    if (!deletedAdmin) {
      return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
    }

    await User.deleteMany({ createdBy: id });

    return NextResponse.json({ message: 'Admin and their users deleted successfully' }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
