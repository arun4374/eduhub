import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';

export async function GET() {
  return NextResponse.json({ success: true, data: [] });
}

export async function POST() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ success: false, message: 'Use /api/admin/updates to publish updates.' }, { status: 405 });
}

export async function PATCH() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ success: true, message: 'No action required' });
}
