import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import fs from "fs";

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

const DB_PATH = "./data/productos.json";

// Leer datos
const readDB = () => JSON.parse(fs.readFileSync(DB_PATH));
// Guardar datos
const writeDB = (data) => fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));


//1. AGREGAR PRODUCTO (POST con validación)

app.post("/api/products", (req, res) => {
  const { nombre, precio } = req.body;

  // Validación requerida
  if (!nombre || !precio) {
    return res.status(400).json({
      error: "El nombre y el precio son obligatorios"
    });
  }

  const productos = readDB();

  const nuevo = {
    id: productos.length > 0 ? productos[productos.length - 1].id + 1 : 1,
    nombre,
    precio
  };

  productos.push(nuevo);
  writeDB(productos);

  res.status(201).json(nuevo);
});


   //2. MOSTRAR PRODUCTO POR ID (GET)

app.get("/api/products/:id", (req, res) => {
  const productos = readDB();
  const id = parseInt(req.params.id);//aqui usamos req.params.id

  const producto = productos.find(p => p.id === id);

  if (!producto) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  res.json(producto);
});


   //3. ACTUALIZAR PRODUCTO (PUT) + Mostrar cómo llega el body

app.put("/api/products/:id", (req, res) => {
  console.log("Body recibido:", req.body); 

  const productos = readDB();
  const id = parseInt(req.params.id);//aqui usamos req.params.id

  const index = productos.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  productos[index] = { ...productos[index], ...req.body };
  writeDB(productos);

  res.json(productos[index]);
});


   //4. ELIMINAR PRODUCTO (DELETE)

app.delete("/api/products/:id", (req, res) => {
  const productos = readDB();
  const id = parseInt(req.params.id); //aqui usamos req.params.id

  const existe = productos.some(p => p.id === id);
  if (!existe) {
    return res.status(404).json({ error: "Producto no encontrado" });
  }

  const nuevos = productos.filter(p => p.id !== id);
  writeDB(nuevos);

  res.status(200).json({
    mensaje: `Producto con ID ${id} eliminado correctamente`
  });
});


   //Servidor

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`);
});
