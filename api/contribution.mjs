export default async function contribution(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const raw = req.query.paise;
  const amount = Number(raw);
  if (typeof raw !== 'string' || !/^\d{3,8}$/.test(raw) || amount < 100 || amount > 50000000) {
    return res.status(400).send('Choose a valid contribution amount in Folio.');
  }
  if (req.method === 'GET') {
    const label = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount / 100);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><title>Folio contribution</title><main><h1>Support Folio</h1><form method="post"><button>Continue to Razorpay · ' + label + '</button></form></main>');
  }
  if (req.method !== 'POST') return res.status(405).end();
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) return res.status(503).send('Contribution checkout is currently unavailable.');
  try {
    const result = await fetch('https://api.razorpay.com/v1/payment_links/', {
      method: 'POST',
      headers: { Authorization: 'Basic ' + Buffer.from(RAZORPAY_KEY_ID + ':' + RAZORPAY_KEY_SECRET).toString('base64'), 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, currency: 'INR', accept_partial: false, description: 'Voluntary Folio contribution' })
    });
    if (result.ok) {
      const link = new URL((await result.json()).short_url);
      if (link.origin === 'https://rzp.io' || link.origin === 'https://rzp.to') return res.redirect(303, link.href);
    }
  } catch {}
  return res.status(502).send('Razorpay checkout is unavailable. Please try again later.');
}
