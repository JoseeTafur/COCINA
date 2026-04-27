const { Resend } = require('resend');
require('dotenv').config();

// Inicializamos Resend con tu KEY
const resend = new Resend(process.env.RESEND_API_KEY);

const sendThankYouEmail = async (email, clienteNombre, total) => {
  if (!email || email.trim() === "") return;

  try {
    const { data, error } = await resend.emails.send({
      from: 'culinaria STORE 🍳 <onboarding@resend.dev>',
      to: [email],
      subject: `¡Gracias por tu compra, ${clienteNombre}!`,
      html: `
        <div style="font-family: 'Segoe UI', sans-serif; color: #3E2723; max-width: 600px; margin: auto; border: 1px solid #E9D8C5; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05);">
          <div style="background-color: #3E2723; padding: 30px; text-align: center;">
            <h1 style="color: #D4A373; margin: 0; letter-spacing: 3px; font-size: 1.5rem;">culinaria STORE</h1>
            <p style="color: white; font-size: 0.7rem; margin-top: 5px; text-transform: uppercase; letter-spacing: 2px;">Equipamiento Gastronómico</p>
          </div>
          
          <div style="padding: 40px; background-color: #ffffff;">
            <h2 style="color: #3E2723; font-size: 1.2rem;">¡Hola, ${clienteNombre}!</h2>
            <p style="line-height: 1.6; color: #5D4037;">Gracias por visitarnos. Confirmamos que tu orden ha sido registrada exitosamente en nuestro sistema.</p>
            
            <div style="background-color: #FFF9F3; border-radius: 8px; padding: 25px; margin: 30px 0; border-left: 5px solid #D4A373;">
              <span style="font-size: 0.8rem; color: #8D7766; font-weight: bold; text-transform: uppercase;">Monto de la Operación</span>
              <h3 style="margin: 5px 0 0; font-size: 2rem; color: #3E2723;">S/ ${total.toFixed(2)}</h3>
            </div>
            
            <p style="font-size: 0.85rem; color: #8D7766; line-height: 1.5;">
              Tu comprobante electrónico ha sido enviado a SUNAT. Puedes solicitar tu impresión térmica en caja o descargar el PDF desde nuestro portal web usando tu número de documento.
            </p>
          </div>
          
          <div style="background-color: #F8F9FA; padding: 20px; text-align: center; border-top: 1px solid #eee;">
            <p style="font-size: 0.7rem; color: #BBB; margin: 0;">© 2026 culinaria STORE - Chiclayo, Perú</p>
          </div>
        </div>
      `,
    });

    if (error) {
      return console.error("❌ Error detectado en Resend:", error);
    }

    console.log("📧 Correo de agradecimiento enviado. ID:", data.id);
  } catch (err) {
    console.error("❌ Fallo en el servicio mailer:", err.message);
  }
};

module.exports = { sendThankYouEmail };