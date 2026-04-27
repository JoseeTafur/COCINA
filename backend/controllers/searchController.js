const Product = require('../models/nosql/Product');
const Fuse = require('fuse.js');
const { poolMySQL: dbMySQL } = require('../config/db');

exports.searchProductsV1 = async (req, res) => {
    try {
        const { q, userId } = req.query;

        if (!q || q.trim() === "") {
            return res.status(200).json({
                status: 'success',
                version: 'v1',
                results: 0,
                data: []
            });
        }

        const products = await Product.find().lean();

        const options = {
            keys: [
                { name: 'nombre', weight: 0.7 },
                { name: 'categoria', weight: 0.3 },
                { name: 'marca', weight: 0.2 },
                { name: 'descripcion', weight: 0.1 }
            ],
            threshold: 0.4, 
            includeScore: true,
            ignoreLocation: true
        };

        //API
        const fuse = new Fuse(products, options);
        const fuzzyResults = fuse.search(q);

        const finalResults = fuzzyResults.map(result => ({
            ...result.item,
            searchScore: result.score
        }));

        try {
            await dbMySQL.query(
                "INSERT INTO search_logs (query_text, results_count, user_id) VALUES (?, ?, ?)",
                [q, finalResults.length, userId || 'Guest']
            );
            console.log(`Búsqueda registrada: "${q}" (${finalResults.length} resultados)`);
        } catch (sqlErr) {
            console.error("Error logueando búsqueda en MySQL:", sqlErr.message);
        }

        res.status(200).json({
            status: 'success',
            version: 'v1',
            results: finalResults.length,
            query: q,
            data: finalResults
        });

    } catch (error) {
        console.error("❌ Error en Search V1:", error);
        res.status(500).json({ 
            status: 'error', 
            message: "Error interno en el motor de búsqueda inteligente" 
        });
    }
};