# card-shop
CARD-SHOP
==========

DESCRIPCIÓN GENERAL
-------------------
Microservicio en Node.js con Express y Redis que gestiona carritos de compra por usuario. 
Cada carrito se almacena como un hash en Redis usando la clave cart:<userId>.

REQUISITOS PREVIOS
------------------
- Node.js 18 o superior.
- Redis instalado o disponible en 127.0.0.1:6379.
- NPM 8 o superior.

DEPENDENCIAS PRINCIPALES
------------------------
- express
- ioredis
- dotenv
- axios
- nodemon (solo para desarrollo)

INSTALACIÓN DE DEPENDENCIAS
---------------------------
npm install

ESTRUCTURA DEL PROYECTO
-----------------------
card-shop/
 ├── redisClient.js
 ├── server.js
 ├── .env
 └── package.json

CONFIGURACIÓN DEL ENTORNO
-------------------------
Archivo .env en la raíz:
PORT=3000
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
CATALOG_BASE_URL=http://localhost:4000/api/catalog

EJECUCIÓN
---------
Modo desarrollo:
npm run dev

Modo producción:
npm start

Salida esperada:
Cart service on :3000

ENDPOINTS DISPONIBLES
---------------------
GET    /health
GET    /cart/:userId
POST   /cart/:userId/items
DELETE /cart/:userId/items/:sku
POST   /cart/:userId/checkout

PRUEBAS RÁPIDAS (PowerShell)
----------------------------
curl.exe -X POST http://localhost:3000/cart/42/items ^
  -H "Content-Type: application/json" ^
  -d "{\"sku\":\"SKU-100\",\"qty\":2}"

Ver carrito:
http://localhost:3000/cart/42

Vaciar carrito:
curl.exe -X POST http://localhost:3000/cart/42/checkout

INTEGRACIÓN CON CATÁLOGO
------------------------
El microservicio puede validar productos contra el catálogo mediante axios.
Descomentar la línea en server.js:
// await axios.get(`${process.env.CATALOG_BASE_URL}/products`, { params: { q: sku } });

SOLUCIÓN DE PROBLEMAS
---------------------
ECONNREFUSED 127.0.0.1:6379  → Redis no ejecutándose.
Carrito vacío                → verificar host/puerto de Redis.
Error de CORS                → instalar y usar cors en Express.

NOTAS ADICIONALES
-----------------
- Cada usuario tiene una clave Redis independiente (cart:<userId>).
- Las operaciones usan comandos hash (HGETALL, HINCRBY, HDEL).
- Puede integrarse con otros microservicios para pagos u órdenes.
