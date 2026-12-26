import mongoose from 'mongoose';
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Comment, { IComment } from '@/models/comment';
import { getAdminSession } from '@/lib/auth';

const EMAIL_REGEX = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/;
const commentRateMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 10;
const WINDOW_MS = 10 * 60 * 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = commentRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    commentRateMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT) return true;
  entry.count += 1;
  return false;
}

/**
 * GET /api/comments
 * Fetches comments for a specific page without exposing commenter emails.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const pageType = searchParams.get('pageType');
  const pageId = searchParams.get('pageId');

  if (!pageType || !pageId) {
    return NextResponse.json({ success: false, error: 'pageType and pageId are required' }, { status: 400 });
  }

  try {
    await dbConnect();

    const comments = await Comment.find({ pageType, pageId })
      .select('-email')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({ success: true, data: comments });
  } catch (error) {
    console.error('GET /api/comments Error:', error);
    return NextResponse.json({ success: false, error: 'An internal server error occurred' }, { status: 500 });
  }
}

/**
 * POST /api/comments
 * Creates a new comment with basic validation and rate limiting.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { success: false, error: 'Too many comments posted. Please try again later.' },
        { status: 429 }
      );
    }

    await dbConnect();

    const body = await req.json();
    const pageType = String(body?.pageType || '').trim();
    const pageId = String(body?.pageId || '').trim();
    const message = String(body?.message || '').trim();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();

    if (!pageType || !pageId || !message || !name || !email) {
      return NextResponse.json(
        { success: false, error: 'All fields are required: pageType, pageId, message, name, email' },
        { status: 400 }
      );
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json({ success: false, error: 'Invalid email address.' }, { status: 400 });
    }
    if (message.length > 1500 || name.length > 80) {
      return NextResponse.json(
        { success: false, error: 'Comment or name exceeds maximum allowed length.' },
        { status: 400 }
      );
    }

    const commentData: Partial<IComment> = {
      pageType: pageType as any,
      pageId,
      message,
      name,
      email,
    };

    const newComment = await Comment.create(commentData);
    const safeComment = newComment.toObject();
    delete (safeComment as any).email;

    return NextResponse.json({ success: true, data: safeComment }, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err: any) => err.message);
      return NextResponse.json({ success: false, error: errors.join(', ') }, { status: 400 });
    }

    console.error('POST /api/comments Error:', error);
    return NextResponse.json({ success: false, error: 'An internal server error occurred' }, { status: 500 });
  }
}

/**
 * DELETE /api/comments?commentId=...
 * Deletes a comment by its ID. Restricted to admin users.
 */
export async function DELETE(req: NextRequest) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
  }

  const commentId = req.nextUrl.searchParams.get('commentId')?.trim();
  if (!commentId || !mongoose.Types.ObjectId.isValid(commentId)) {
    return NextResponse.json({ success: false, error: 'Invalid commentId' }, { status: 400 });
  }

  try {
    await dbConnect();
    const deleted = await Comment.findByIdAndDelete(commentId).lean();
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Comment not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/comments Error:', error);
    return NextResponse.json({ success: false, error: 'An internal server error occurred' }, { status: 500 });
  }
}
