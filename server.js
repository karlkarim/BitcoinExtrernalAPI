const express = require('express');
const bodyParser = require('body-parser');
const app = express();
app.use(bodyParser.urlencoded({ extended: false, limit: '10kb' }));
app.get('/', (req, res) => res.sendFile(__dirname + '/index.html'));
app.post('/', async (req, res) => {
    const currency = req.body.currency;
    const input = req.body.input;
    const amount = typeof input === 'string' && input.trim() !== '' ? Number(input) : NaN;
    if (!['EUR', 'USD'].includes(currency) || !Number.isFinite(amount) || amount < 0) {
        return res.status(400).type('text/plain').send('Enter a non-negative amount and choose EUR or USD.');
    }
    try {
        const response = await fetch(`https://api.coindesk.com/v1/bpi/currentprice/${currency}.json`, {
            signal: AbortSignal.timeout(5000), redirect: 'error'
        });
        if (!response.ok) throw new Error('Price service returned an error');
        const data = await response.json();
        const price = data.bpi?.[currency]?.rate_float;
        if (typeof price !== 'number' || !Number.isFinite(price)) throw new Error('Invalid price response');
        return res.type('text/plain').send(`Your ${amount} bitcoins are worth ${(amount * price).toFixed(2)}${currency}.`);
    } catch {
        return res.status(502).type('text/plain').send('Price service is unavailable. Please try again later.');
    }
});
if (require.main === module) {
    app.listen(process.env.PORT || 3000, () => console.log('Server has started.'));
}
module.exports = app;
