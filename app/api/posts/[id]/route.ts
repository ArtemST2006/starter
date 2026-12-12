import { NextResponse } from 'next/server';
import { deletePost, getPost, updatePost } from '@/lib/store';
import { parsePost } from '@/lib/post-input';

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  if (!isUuid(params.id)) {
    return NextResponse.json({ error: 'invalid id' }, { status: 400 });
  }

  const post = await getPost(params.id);
  if (!post) return NextResponse.json({ error: 'post not found' }, { status: 404 });
  return NextResponse.json(post);
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  if (!isUuid(params.id)) {
    return NextResponse.json({ error: 'invalid id' }, { status: 400 });
  }

  const removed = await deletePost(params.id);
  if (!removed) return NextResponse.json({ error: 'post not found' }, { status: 404 });
  return new NextResponse(null, { status: 204 });
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  if (!isUuid(params.id)) {
    return NextResponse.json({ error: 'invalid id' }, { status: 400 });
  }

  const raw = await request.json().catch(() => null);
  const parsed = parsePost(raw);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const post = await updatePost(params.id, parsed.value);

  if (!post) {
    return NextResponse.json({ error: 'post not found' }, { status: 404 });
  }

  return NextResponse.json(post);
}
