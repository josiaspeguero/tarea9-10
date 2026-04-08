const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

const db = mysql.createPool({
  host: "localhost",
  port: 3306,
  user: "root",
  password: "12345",
  database: "cielo_observaciones",
});

app.get("/observacion", (req, res) => {
  db.query(
    "SELECT * FROM observacion ORDER BY fecha_hora DESC",
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json(results);
    },
  );
});

app.post("/observacion", (req, res) => {
  const {
    titulo,
    fecha_hora,
    lat,
    lng,
    ubicacion_texto,
    duracion_seg,
    categoria,
    condiciones_cielo,
    descripcion,
    foto_path,
    audio_path,
  } = req.body;

  const query = `
    INSERT INTO observacion 
    (titulo, fecha_hora, lat, lng, ubicacion_texto, duracion_seg, categoria, condiciones_cielo, descripcion, foto_path, audio_path) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [
      titulo,
      fecha_hora,
      lat,
      lng,
      ubicacion_texto,
      duracion_seg,
      categoria,
      condiciones_cielo,
      descripcion,
      foto_path,
      audio_path,
    ],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json({ id: results.insertId });
    },
  );
});

app.get("/perfil/:id", (req, res) => {
  db.query(
    "SELECT * FROM perfil WHERE id = ?",
    [req.params.id],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json(results[0] || {});
    },
  );
});

app.put("/perfil/:id", (req, res) => {
  const { nombre, apellido, matricula, foto_path, frase } = req.body;
  const query = `
    INSERT INTO perfil (id, nombre, apellido, matricula, foto_path, frase) 
    VALUES (?, ?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE 
    nombre=VALUES(nombre), apellido=VALUES(apellido), matricula=VALUES(matricula), foto_path=VALUES(foto_path), frase=VALUES(frase)
  `;

  db.query(
    query,
    [req.params.id, nombre, apellido, matricula, foto_path, frase],
    (err, results) => {
      if (err) return res.status(500).json(err);
      res.json({ success: true });
    },
  );
});

app.post("/clear", (req, res) => {
  db.query("DELETE FROM observacion", (err1) => {
    if (err1) return res.status(500).json(err1);
    db.query("DELETE FROM perfil", (err2) => {
      if (err2) return res.status(500).json(err2);
      res.json({ success: true });
    });
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
