import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Note from '@/models/Note';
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
    if (!authUser || authUser.role !== 'user') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const notes = await Note.find({ userId: authUser.userId }).sort({ createdAt: -1 });

    return NextResponse.json(notes, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  await connectToDatabase();
  try {
    const authUser = await getAuthUser(req);
    if (!authUser || authUser.role !== 'user') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { title, content } = await req.json();

    const note = await Note.create({
      title,
      content,
      userId: authUser.userId
    });

    return NextResponse.json({ message: 'Note created successfully', note }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
