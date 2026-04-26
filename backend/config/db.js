const mongoose = require('mongoose');
const mysql = require('mysql2/promise');

const connectMongo = async () => {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB: Usuarios e Ingredientes listos");
};

const poolMySQL = mysql.createPool({
  host: 'localhost',
  user: 'root',      // 👈 XAMPP por defecto usa 'root'
  password: '',      // 👈 XAMPP por defecto está vacío
  database: 'contable_cocina_db', // 👈 ASEGÚRATE que este nombre sea igual al de tu PHPMyAdmin
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

console.log("✅ MySQL: Gestión de Comprobantes lista");

module.exports = { connectMongo, poolMySQL };