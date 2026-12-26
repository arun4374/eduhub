import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { findSubjectBySlug } from '@/lib/subjects';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const slug = (await params).slug;
  const subject = await findSubjectBySlug(slug.toLowerCase());

  if (!subject) {
    return NextResponse.json({ success: false, message: 'Subject not found' }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: subject });
}

export async function PUT() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ success: false, message: 'Not implemented' }, { status: 501 });
}

export async function DELETE() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, message: 'Forbidden' }, { status: 403 });
  }
  return NextResponse.json({ success: false, message: 'Not implemented' }, { status: 501 });
}
