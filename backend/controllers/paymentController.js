const axios = require('axios');

exports.createPayment = async (req, res) => {
  // Desestructuramos cart y total (como se envía desde el modal)
  const { cart, total } = req.body;

  try {
    const formattedTotal = Number(parseFloat(total).toFixed(2));

    const response = await axios.post(
      'https://api.dlocalgo.com/v1/payments', 
      {
        country: 'PE',
        currency: 'PEN',
        amount: formattedTotal,
        lang: 'es',
        success_url: 'http://localhost:5173/payment-success',
        back_url: 'http://localhost:5173/cart',
        items: cart.map((item, idx) => ({
          id: `PROD-${idx + 1}`,
          name: String(item.nombre).substring(0, 50),
          amount: Number(parseFloat(item.precio).toFixed(2)),
          quantity: parseInt(item.quantity)
        }))
      },
      {
        headers: {
          // Usamos los headers directos de la integración API Go
          'X-Api-Key': process.env.DLOCAL_API_KEY.trim(),
          'X-Secret-Key': process.env.DLOCAL_API_SECRET.trim(),
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({ checkout_url: response.data.checkout_url });

  } catch (error) {
    console.error('❌ Error dLocal API:', error.response?.data || error.message);
    res.status(500).json({ 
        message: 'No se pudo generar el enlace de pago.',
        detail: error.response?.data 
    });
  }
};