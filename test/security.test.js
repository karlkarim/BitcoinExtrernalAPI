const { test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');
test('validates input, avoids HTML reflection and handles price service failures', async () => {
    const realFetch = global.fetch;
    let upstreamCalls = 0;
    let fail = false;
    global.fetch = async (url, options) => {
        if (String(url).startsWith('https://api.coindesk.com/')) {
            upstreamCalls++;
            assert.equal(options.redirect, 'error');
            if (fail) throw new Error('upstream unavailable');
            return { ok: true, json: async () => ({ bpi: { EUR: { rate_float: 100 } } }) };
        }
        return realFetch(url, options);
    };
    const server = app.listen(0, '127.0.0.1');
    await new Promise(resolve => server.once('listening', resolve));
    const url = `http://127.0.0.1:${server.address().port}/`;
    const post = values => realFetch(url, { method: 'POST', body: new URLSearchParams(values) });
    try {
        for (const values of [{ input: '<script>alert(1)</script>', currency: 'EUR' }, { input: '1', currency: '../../etc/passwd' }, { input: '', currency: 'EUR' }]) {
            assert.equal((await post(values)).status, 400);
        }
        assert.equal(upstreamCalls, 0);
        const success = await post({ input: '2', currency: 'EUR' });
        assert.equal(success.status, 200);
        assert.match(success.headers.get('content-type'), /text\/plain/);
        assert.equal(await success.text(), 'Your 2 bitcoins are worth 200.00EUR.');
        fail = true;
        assert.equal((await post({ input: '2', currency: 'EUR' })).status, 502);
    } finally {
        global.fetch = realFetch;
        await new Promise(resolve => server.close(resolve));
    }
});
