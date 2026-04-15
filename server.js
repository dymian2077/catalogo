const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());

// Servir frontend
app.use(express.static(path.join(__dirname, 'public')));

// Banco de dados
const db = new sqlite3.Database('./database.db');

// Criar tabela
db.run(`
  CREATE TABLE IF NOT EXISTS reservas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    itemIndex INTEGER,
    nome TEXT,
    whatsapp TEXT
  )
`);

// ROTA: salvar reserva
app.post('/reservar', (req, res) => {
    const { itemIndex, nome, whatsapp } = req.body;

    db.run(
        `INSERT INTO reservas (itemIndex, nome, whatsapp) VALUES (?, ?, ?)`,
        [itemIndex, nome, whatsapp],
        function (err) {
            if (err) {
                console.log(err);
                return res.json({ success: false });
            }
            res.json({ success: true });
        }
    );
});

// ROTA: listar reservas
app.get('/reservas', (req, res) => {
    db.all(`SELECT * FROM reservas`, [], (err, rows) => {
        if (err) {
            return res.json([]);
        }
        res.json(rows);
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});

const ADMIN_PASSWORD = "207703"; // 🔥 MUDE ISSO

// LOGIN ADMIN
app.post('/admin-login', (req, res) => {
    const { password } = req.body;

    if (password === ADMIN_PASSWORD) {
        res.json({ success: true });
    } else {
        res.json({ success: false });
    }
});

// LISTAR RESERVAS (ADMIN)
app.get('/admin-reservas', (req, res) => {
    db.all(`SELECT * FROM reservas`, [], (err, rows) => {
        if (err) return res.json([]);
        res.json(rows);
    });
});

// REMOVER UMA RESERVA
app.delete('/admin-remover/:id', (req, res) => {
    const { id } = req.params;

    db.run(`DELETE FROM reservas WHERE id = ?`, [id], function (err) {
        if (err) return res.json({ success: false });
        res.json({ success: true });
    });
});

// LIMPAR TODAS
app.delete('/admin-limpar', (req, res) => {
    db.run(`DELETE FROM reservas`, [], function (err) {
        if (err) return res.json({ success: false });
        res.json({ success: true });
    });
});