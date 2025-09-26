const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Configuración de la conexión a MySQL
const pool = mysql.createPool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASS,
  port: process.env.DB_PORT,
});

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || "supersecret";

// ================== REGISTRO ==================
app.post("/api/register", async (req, res) => {
  const { usuario, correo, password, nombres, apellidos, telefono, direccion, ciudad, pais } = req.body;
  if (!usuario || !correo || !password || !nombres || !apellidos || !telefono || !direccion || !ciudad || !pais) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  try {
    // Verificar si el usuario ya existe
    const [userExists] = await pool.query("SELECT id_user FROM users WHERE usuario_user = ?", [usuario]);
    if (userExists.length > 0) {
      return res.status(409).json({ error: "El usuario ya existe" });
    }

    // Hashear contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Obtener fecha actual en formato YYYY-MM-DD HH:mm:ss
const fechaCreacion = new Date();

const [result] = await pool.query(
  `INSERT INTO users 
   (usuario_user, correo_user, password_user, nombres_user, apellidos_user, telefono_user, direccion_user, ciudad_user, pais_user, fecha_creacion_user, activo_user) 
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  [
    usuario, 
    correo, 
    hashedPassword, 
    nombres, 
    apellidos, 
    telefono, 
    direccion, 
    ciudad, 
    pais, 
    fechaCreacion, 
    1 // activo_user en TRUE
  ]
);

    const newUserId = result.insertId;

    // Generar token
    const token = jwt.sign({ id: newUserId, correo, usuario }, JWT_SECRET, { expiresIn: "2h" });

    res.status(201).json({ usuario, correo, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error registrando usuario" });
  }
});

// ================== LOGIN ==================
app.post("/api/login", async (req, res) => {
  const { usuario, password } = req.body;
  if (!usuario || !password) {
    return res.status(400).json({ error: "Faltan campos obligatorios" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT id_user, usuario_user, correo_user, password_user FROM users WHERE usuario_user = ?",
      [usuario]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password_user);
    if (!valid) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { id: user.id_user, correo: user.correo_user, usuario: user.usuario_user },
      JWT_SECRET,
      { expiresIn: "2h" }
    );

    delete user.password_user;
    res.json({ user, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error en login" });
  }
});

// ================== PRODUCTOS ==================
// Obtener todos
app.get("/api/productos", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM productos ORDER BY id_product ASC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error obteniendo productos" });
  }
});

// Obtener por ID
app.get("/api/producto/:id_product", async (req, res) => {
  const { id_product } = req.params;
  try {
    const [rows] = await pool.query("SELECT * FROM productos WHERE id_product = ?", [id_product]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error obteniendo producto" });
  }
});

// ================== CATEGORÍAS ==================
// Obtener todas
app.get("/api/categorias", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM categorias ORDER BY id_categoria ASC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error obteniendo categorias" });
  }
});

// Obtener productos por categoría
app.get("/api/productos/categoria/:id_categoria", async (req, res) => {
  const { id_categoria } = req.params;
  try {
    const [rows] = await pool.query(
      "SELECT * FROM productos WHERE id_categoria_fk = ? ORDER BY id_product ASC",
      [id_categoria]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error obteniendo productos por categoria" });
  }
});

// ================== USUARIOS ==================
app.get("/api/usuarios", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM users ORDER BY id_user ASC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error obteniendo usuarios" });
  }
});

// ================== INICIAR SERVIDOR ==================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`));
