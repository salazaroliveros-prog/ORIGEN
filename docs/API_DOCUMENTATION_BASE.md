# Documentación Básica de API — ORIGEN ERP

**Última actualización:** 2024-11-02

## Resumen general

ORIGEN ERP expone las siguientes API routes bajo `/api/*` para operaciones CRUD y funcionalidades del sistema. Todas las responden a solicitudes JSON y requieren autenticación Firebase.

## Rutas de Autenticación

| Método | Endpoint             | Descripción                         | Autenticación |
| ------ | -------------------- | ----------------------------------- | ------------- |
| POST   | `/api/auth/login`    | Inicio de sesión con email/password | Requerido     |
| POST   | `/api/auth/register` | Registro de nuevo usuario           | Requerido     |
| POST   | `/api/auth/logout`   | Cierre de sesión                    | Requerido     |

## Rutas de Proyectos

| Método | Endpoint             | Descripción                     | Autenticación |
| ------ | -------------------- | ------------------------------- | ------------- |
| GET    | `/api/projects`      | Listar proyectos de la empresa  | Requerido     |
| POST   | `/api/projects`      | Crear nuevo proyecto            | Requerido     |
| GET    | `/api/projects/[id]` | Obtener proyecto por ID         | Requerido     |
| PUT    | `/api/projects/[id]` | Actualizar proyecto             | Requerido     |
| DELETE | `/api/projects/[id]` | Archivar proyecto (soft delete) | Requerido     |

## Rutas de Partidas APU (Budget Items)

| Método | Endpoint              | Descripción                        | Autenticación |
| ------ | --------------------- | ---------------------------------- | ------------- |
| GET    | `/api/apu-items`      | Listar partidas APU de un proyecto | Requerido     |
| POST   | `/api/apu-items`      | Crear nueva partida APU            | Requerido     |
| GET    | `/api/apu-items/[id]` | Obtener partida APU por ID         | Requerido     |
| PUT    | `/api/apu-items/[id]` | Actualizar partida APU             | Requerido     |
| DELETE | `/api/apu-items/[id]` | Eliminar partida APU               | Requerido     |

## Rutas de Gastos

| Método | Endpoint             | Descripción                  | Autenticación |
| ------ | -------------------- | ---------------------------- | ------------- |
| GET    | `/api/expenses`      | Listar gastos de un proyecto | Requerido     |
| POST   | `/api/expenses`      | Crear nuevo gasto            | Requerido     |
| GET    | `/api/expenses/[id]` | Obtener gasto por ID         | Requerido     |
| PUT    | `/api/expenses/[id]` | Actualizar gasto             | Requerido     |
| DELETE | `/api/expenses/[id]` | Eliminar gasto               | Requerido     |

## Rutas de Nómina / Personal

| Método | Endpoint              | Descripción                    | Autenticación |
| ------ | --------------------- | ------------------------------ | ------------- |
| GET    | `/api/employees`      | Listar empleados de la empresa | Requerido     |
| POST   | `/api/employees`      | Crear nuevo empleado           | Requerido     |
| GET    | `/api/employees/[id]` | Obtener empleado por ID        | Requerido     |
| PUT    | `/api/employees/[id]` | Actualizar empleado            | Requerido     |
| DELETE | `/api/employees/[id]` | Eliminar empleado              | Requerido     |

## Rutas de Cotizaciones

| Método | Endpoint           | Descripción                       | Autenticación |
| ------ | ------------------ | --------------------------------- | ------------- |
| GET    | `/api/quotes`      | Listar cotizaciones de la empresa | Requerido     |
| POST   | `/api/quotes`      | Crear nueva cotización            | Requerido     |
| GET    | `/api/quotes/[id]` | Obtener cotización por ID         | Requerido     |
| PUT    | `/api/quotes/[id]` | Actualizar estado de cotización   | Requerido     |

## Headers de respuesta estándar

| Header                   | Valor              | Descripción                                |
| ------------------------ | ------------------ | ------------------------------------------ |
| `Content-Type`           | `application/json` | Tipo de contenido                          |
| `X-Rate-Limit-Remaining` | Número             | Solicitudes restantes en el ventana actual |
| `X-Rate-Limit-Reset`     | Timestamp          | Cuándo se reinicia el límite               |

## Manejo de errores

Todos los errores siguen un formato estándar:

```json
{
  "success": false,
  "error": "Error descriptivo",
  "code": "ERROR_CODE"
}
```

Códigos de error comunes:

- `AUTH_ERROR`: Falta o credenciales inválidas
- `VALIDATION_ERROR`: Datos de entrada inválidos
- `RATE_LIMIT_EXCEEDED`: Demasiadas solicitudes (429)
- `NOT_FOUND`: Recurso no encontrado
- `FORBIDDEN`: No autorizado para este recurso

## Ejemplo de petición con autenticación

```bash
curl -X POST https://origen-one-kohl.vercel.app/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@empresa.com", "password": "123456"}'
```

## Limitaciones conocidas

- Rate limiting: 30 solicitudes por minuto por IP (configurado en `lib/security.ts`)
- CORS: Configurado para orígenes permitidos en `middleware.ts`
- Tiempo de espera: Operaciones de Firestore pueden tener timeouts de 30+ segundos en condiciones adversas
