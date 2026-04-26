const { poolMySQL } = require('../config/db'); // Asegúrate de importar tu pool

// GET: Obtener todos los comprobantes desde MySQL
exports.getInvoices = async (req, res) => {
  try {
    const [rows] = await poolMySQL.query('SELECT * FROM facturas ORDER BY fecha DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener comprobantes de MySQL', error: error.message });
  }
};

// POST: Crear comprobante en MySQL (Ya no usa el modelo Invoice de Mongo)
exports.createInvoice = async (invoiceData) => {
  try {
    const { codigo, fecha, medioPago, cliente, links, situacion, orden_id_mongo } = invoiceData;

    const query = `
      INSERT INTO facturas 
      (codigo_unico, fecha, medio_pago, cliente_nombre, cliente_documento, cliente_direccion, 
       xml_sin_firmar, xml_firmado, pdf_a4, pdf_ticket, situacion, orden_id_mongo) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    const values = [
      codigo, fecha, medioPago, cliente.nombre, cliente.documento, cliente.direccion,
      links["xml-sin-firmar"], links["xml-firmado"], links["pdf-a4"], links["pdf-ticket"],
      situacion, orden_id_mongo
    ];

    const [result] = await poolMySQL.execute(query, values);
    return { id: result.insertId, ...invoiceData };
  } catch (error) {
    console.error('❌ Error en MySQL Invoice:', error.message);
    throw error;
  }
};