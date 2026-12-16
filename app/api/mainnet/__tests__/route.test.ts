import { afterEach, describe, expect, it, vi } from 'vitest';

import { POST } from '../route';

const read = { id: 1, jsonrpc: '2.0', method: 'getSlot' };

function request(payload: unknown, origin = 'https://example.com') {
    return new Request('https://example.com/api/mainnet', {
        body: JSON.stringify(payload),
        headers: { origin },
        method: 'POST',
    });
}

describe('mainnet RPC', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('should keep the key on the server and preserves integer precision', async () => {
        vi.stubEnv('HELIUS_API_KEY', 'example-key');
        const body = '{"jsonrpc":"2.0","id":1,"result":9007199254740993}';
        const upstream = vi.fn().mockResolvedValue(new Response(body));
        vi.stubGlobal('fetch', upstream);
        const response = await POST(request(read));
        expect(upstream).toHaveBeenCalledWith(
            'https://mainnet.helius-rpc.com/?api-key=example-key',
            expect.objectContaining({ body: JSON.stringify(read), method: 'POST' }),
        );
        expect(await response.text()).toBe(body);
    });

    it('should reject cross-origin calls and batches containing writes', async () => {
        const upstream = vi.fn();
        vi.stubGlobal('fetch', upstream);
        expect((await POST(request(read, 'https://other.example'))).status).toBe(403);
        expect((await POST(request([read, { ...read, method: 'sendTransaction' }]))).status).toBe(403);
        expect(upstream).not.toHaveBeenCalled();
    });

    it('should hide provider error details', async () => {
        vi.stubEnv('HELIUS_API_KEY', 'example-key');
        vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('example-key', { status: 401 })));
        const response = await POST(request(read));
        expect(response.status).toBe(502);
        expect(await response.text()).toBe('');
    });
});
