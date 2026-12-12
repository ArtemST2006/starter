import { NextResponse } from 'next/server';
import { deletePost, getPost } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  if (!post) return NextResponse.json({ error: 'post not found' }, { status: 404 });
  return NextResponse.json(post);
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const removed = await deletePost(params.id);
  if (!removed) return NextResponse.json({ error: 'post not found' }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}
