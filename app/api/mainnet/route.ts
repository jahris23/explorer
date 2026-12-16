import { is, literal, string, type } from 'superstruct';

const readRequest = type({ jsonrpc: literal('2.0'), method: string() });

export async function POST(request: Request) {
    const origin = request.headers.get('origin');
    if (origin && origin !== new URL(request.url).origin) return new Response(undefined, { status: 403 });

    const body = await request.text();
    if (body.length > 131072) return new Response(undefined, { status: 413 });

    let rpc: unknown;
    try {
        rpc = JSON.parse(body);
    } catch {
        return new Response(undefined, { status: 400 });
    }
    const calls = Array.isArray(rpc) ? rpc : [rpc];
    if (!calls.length || calls.length > 25 || !calls.every(isRead)) return new Response(undefined, { status: 403 });

    const key = process.env['HELIUS_API_KEY']?.trim();
    if (!key) return new Response(undefined, { status: 503 });
    try {
        const response = await fetch(`https://mainnet.helius-rpc.com/?api-key=${encodeURIComponent(key)}`, {
            body,
            headers: { 'Content-Type': 'application/json' },
            method: 'POST',
            redirect: 'error',
            signal: AbortSignal.timeout(25000),
        });
        if (!response.ok) return new Response(undefined, { status: response.status === 429 ? 429 : 502 });
        // Stream the original JSON so large balances keep their full precision.
        return new Response(response.body, {
            headers: { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' },
        });
    } catch {
        return new Response(undefined, { status: 502 });
    }
}

function isRead(call: unknown) {
    if (!is(call, readRequest)) return false;
    const { method } = call;
    return method.startsWith('get') || method === 'isBlockhashValid' || method === 'minimumLedgerSlot';
}
