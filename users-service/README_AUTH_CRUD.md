
# users-service (actualizado) — JWT + CRUD Productos (PostgreSQL)

Este servicio ahora expone autenticación JWT y un CRUD protegido de **productos** usando PostgreSQL.
No modifica el front actual ni el gateway; solo suma endpoints bajo `/api` para consumir desde React.

## Requisitos
- Node 18+
- PostgreSQL en marcha con un esquema accesible (variables en `.env`)

Copia `.env.example` ⇒ `.env` y ajusta credenciales.

## Instalar y ejecutar

```bash
cd users-service
npm install
npm run start
# Por defecto: http://localhost:3001
```

## Endpoints

- `POST /api/registrar` → crear usuario. Body: `{ nombre, correo, contrasena, cedula? }`
- `POST /api/login` → `{ correo, contrasena }` ⇒ `{ access_token }`
- `GET  /api/profile` (Bearer token)
- `GET  /api/productos` (Bearer token)
- `GET  /api/productos/:id` (Bearer token)
- `POST /api/productos` (Bearer token) Body: `{ nombre, precio, stock }`
- `PUT  /api/productos/:id` (Bearer token) Body parcial
- `DELETE /api/productos/:id` (Bearer token)

### Ejemplo rápido (curl)

```bash
# registrar
curl -X POST http://localhost:3001/api/registrar -H "Content-Type: application/json" -d '{"nombre":"Admin","correo":"admin@demo.com","contrasena":"admin123"}'

# login
TOKEN=$(curl -s -X POST http://localhost:3001/api/login -H "Content-Type: application/json" -d '{"correo":"admin@demo.com","contrasena":"admin123"}' | jq -r .access_token)

# crear producto
curl -X POST http://localhost:3001/api/productos -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"nombre":"Teclado","precio":120000,"stock":5}'
```

### Axios + TypeScript (cliente)

```ts
import axios from 'axios';

const api = axios.create({ baseURL: '/api' }); // via gateway

export async function login(correo: string, contrasena: string) {
  const { data } = await api.post('/login', { correo, contrasena });
  api.defaults.headers.common.Authorization = `Bearer ${data.access_token}`;
  return data;
}

export async function getProductos() {
  const { data } = await api.get('/productos');
  return data;
}
```

> El gateway (`api-gateway`) ya enruta `/api` → `users-service`, así que el front puede llamar a `/api/...` directamente.
