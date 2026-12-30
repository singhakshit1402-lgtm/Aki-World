import { NextRequest, NextResponse } from 'next/server';
import {
  getPushSubscriberCountAsync,
  getVapidPublicKey,
  isPushConfigured,
  isValidPushSubscription,
  removePushSubscriptionAsync,
  savePushSubscriptionAsync,
} from '@/lib/pushService';
import { getVerifiedSession } from '@/lib/serverAuth';

export async function GET(req: NextRequest) {
  const session = getVerifiedSession(req);
  const base = {
    configured: isPushConfigured(),
    publicKey: getVapidPublicKey(),
  };
  if (session?.isBoss) {
    const subscriberCount = await getPushSubscriberCountAsync();
    return NextResponse.json({ ...base, subscriberCount }, { headers: { 'Cache-Control': 'no-store' } });
  }
  return NextResponse.json(base, { headers: { 'Cache-Control': 'public, max-age=3600' } });
}

export async function POST(req: NextRequest) {
  try {
    const session = getVerifiedSession(req);
    const body = await req.json();
    const action = typeof body?.action === 'string' ? body.action.toUpperCase() : 'SUBSCRIBE';

    if (action === 'UNSUBSCRIBE') {
      const endpoint = typeof body?.endpoint === 'string' ? body.endpoint : body?.subscription?.endpoint;
      if (typeof endpoint !== 'string' || !endpoint) {
        return NextResponse.json({ error: 'Missing endpoint' }, { status: 400 });
      }
      if (!session) {
        return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
      }
      const subscriberCount = await removePushSubscriptionAsync(endpoint);
      return NextResponse.json({
        success: true,
        ...(session.isBoss ? { subscriberCount } : {}),
      });
    }

    if (!session) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    if (!isValidPushSubscription(body?.subscription)) {
      return NextResponse.json({ error: 'Invalid push subscription payload' }, { status: 400 });
    }

    const subscriberCount = await savePushSubscriptionAsync(body.subscription, {
      admissionNo: session.adm,
      studentName: typeof body?.user?.name === 'string' ? body.user.name.slice(0, 80) : undefined,
    });

    return NextResponse.json({
      success: true,
      configured: isPushConfigured(),
      ...(session.isBoss ? { subscriberCount } : {}),
    });
  } catch {
    return NextResponse.json({ error: 'Failed to process push subscription' }, { status: 400 });
  }
}
