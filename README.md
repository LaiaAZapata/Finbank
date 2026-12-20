<p align="center"><img src="docs/banner.png" alt="FinBank: tu banco, en tu bolsillo. App con React Native, Expo y TypeScript" width="100%"></p>

# FinBank · Prueba técnica Frontend (React Native + Expo + TypeScript)

[![CI](../../actions/workflows/ci.yml/badge.svg)](../../actions/workflows/ci.yml) [![Deploy web](../../actions/workflows/deploy-web.yml/badge.svg)](../../actions/workflows/deploy-web.yml)

**▶ Pruébala en el navegador:** https://laiaazapata.github.io/Finbank/ (código SMS `482916`; en web la biometría se acepta sola). Para la mejor experiencia, ábrela desde el móvil o con la vista de dispositivo del navegador.

App bancaria móvil con **selector de perfil activo** (personal, empresa y cuenta infantil), sus cuentas y tarjetas, búsqueda de movimientos con filtros y paginación, detalle con comprobante descargable, transferencias con confirmación y resultado (éxito/error), activación simulada de **FinToken** y modo claro/oscuro.

| Inicio | Movimientos | Confirmar envío | Error | Modo oscuro |
| --- | --- | --- | --- | --- |
| ![](docs/screens/home.png) | ![](docs/screens/movements.png) | ![](docs/screens/confirm.png) | ![](docs/screens/error.png) | ![](docs/screens/filters-dark.png) |

---

## Cómo ejecutarla

Requisitos: Node 22.13+ y npm. Para el teléfono: la app **Expo Go** (SDK 58) o un emulador.

```bash
npm install
npm start            # abre Expo; pulsa i (iOS), a (Android) o w (web)
```

Así la app usa los **mocks JSON en memoria** (opción B del enunciado): no hace falta levantar nada más.

### Si Expo Go se queda cargando en el teléfono

Casi siempre es la red: el teléfono no llega a Metro en tu PC.

1. **Usa el túnel** (funciona aunque estén en redes distintas): `npm run start:tunnel` y escanea el QR nuevo.
2. Si prefieres la red local: teléfono y PC en **la misma Wi‑Fi** (no la de invitados), y permite Node.js en el **Firewall de Windows** para redes privadas (puerto 8081). Luego `npm run start:lan`.
3. Expo Go debe ser compatible con **SDK 58** (actualízalo desde la tienda). Si no lo es, verás un error de versión, no una carga infinita.
4. No uses `localhost` en `EXPO_PUBLIC_API_URL` desde el teléfono: usa la IP de tu PC.

### Con la API mock (opción A, JSON Server)

```bash
cp .env.example .env.local
# en .env.local → EXPO_PUBLIC_API_URL=http://localhost:3001  (en un teléfono físico usa la IP de tu PC)
npm run dev          # levanta JSON Server (puerto 3001) y Expo a la vez
```

`npm run api` levanta solo la API. Variables: `PORT` (3001), `DELAY` en ms (400), `FAIL_RATE` 0‑1 (0) para provocar errores 503 aleatorios.

| Endpoint | Descripción |
| --- | --- |
| `GET /profiles`, `GET /profiles/:id` | Perfiles disponibles / un perfil (`UserProfile`) |
| `GET /accounts?ownerId=` | Cuentas del perfil (`Account`) |
| `GET /cards`, `GET /beneficiaries?ownerId=` | Tarjeta de crédito y cuentas de terceros guardadas |
| `GET /transactions/:id` | Un movimiento (`Transaction`) |
| `GET /transactions/search?accountId=&q=&direction=&type=&dateFrom=&dateTo=&minAmount=&maxAmount=&page=&pageSize=` | Búsqueda + filtros + paginación |
| `POST /transfers` | Transferencia. Responde `201` o `422 { code, message }` |

Los datos están en [`data/`](data) (`accounts.json`, `transactions.json`, `profiles.json`, `cards.json`, `beneficiaries.json`) y se regeneran de forma determinista con `npm run mocks:generate`. Las fechas se desplazan al arrancar para que el movimiento más reciente sea siempre "ayer" y los filtros por fecha y el gráfico tengan sentido el día que se revise.

### Para probar los flujos

- **Cambiar de perfil:** Perfil → *Cambiar de perfil* (o toca tu foto en Inicio). Hay tres perfiles, cada uno con sus cuentas, tarjetas y movimientos:

  | Perfil | Tipo | Cuentas | Tarjeta |
  | --- | --- | --- | --- |
  | Claudia Martínez | Personal | Ahorros DOP, Ahorros USD, Corriente DOP | Visa •••• 4821 |
  | Estudio Creativo CM | Empresa | Corriente DOP (Operaciones), Ahorros USD | Mastercard •••• 7305 |
  | Mateo Martínez | Cuenta infantil | Ahorro infantil DOP (puede enviar a *Mamá*) | — |

- **Primer ingreso (FinToken):** *Activar mi FinToken* → código SMS `482916` (aparece como notificación simulada) → crea un PIN de 4 dígitos (no vale 1234, 0000…) → Face ID (en web/simulador sin biometría se acepta) → código que rota cada 30 s → *Entrar*.
- **Volver a entrar:** Perfil → *Cerrar sesión*. El token queda en el teléfono y se entra con Face ID o PIN. *Quitar FinToken de este teléfono* reinicia el flujo completo.
- **Error de transferencia:** envía más de **RD$50,000** desde *Ahorros pesos* (límite diario, lo valida "el banco", no el formulario). Sin conexión: `FAIL_RATE=1 npm run api`.
- **Estados de carga y error:** `EXPO_PUBLIC_FAIL_RATE=0.5 npm start`.

## Scripts

| Script | Qué hace |
| --- | --- |
| `npm start` / `npm run dev` | Expo / API + Expo |
| `npm run start:tunnel` · `npm run start:lan` | Expo por túnel (cualquier red) · por red local |
| `npm run api` | JSON Server con rutas propias |
| `npm test` · `npm run test:coverage` | Jest + React Native Testing Library |
| `npm run typecheck` · `npm run lint` | `tsc --noEmit` · ESLint (config Expo + React Compiler rules) |
| `npm run check` | Las tres cosas anteriores |

## Arquitectura

Capas con dependencias hacia dentro (clean architecture), pensadas para crecer sin sobre‑ingeniería:

```
src/
  domain/        Entidades + esquemas Zod, reglas puras (búsqueda, filtros, totales, validación de transferencias, comprobante)
  data/          Adaptadores del puerto BankRepository: HTTP (JSON Server, respuestas validadas con Zod) y en memoria
                 MockBank: operaciones sobre los mocks, compartidas por la app y por el servidor
  state/         Zustand (sesión/FinToken, preferencias, borrador de transferencia) + hooks de TanStack Query
  components/    Atomic Design: atoms → molecules → organisms
  screens/       Pantallas (sin conocimiento de rutas concretas de datos)
  app/           Rutas de Expo Router (archivos finos que montan una pantalla)
server/          JSON Server + rutas /transactions/search y /transfers
```

- **Puerto y adaptadores.** Las pantallas solo conocen `BankRepository` (inyectado con un `RepositoryProvider`). `createRepository()` elige HTTP si hay `EXPO_PUBLIC_API_URL` y si no, memoria. Los tests usan el adaptador en memoria sin latencia.
- **Una sola lógica de negocio.** El servidor importa `MockBank` y las reglas de `domain/` vía `tsx`, así filtros, paginación y validación son idénticos en las dos fuentes de datos.
- **Estado.** *Servidor* → TanStack Query (caché 60 s, reintentos solo para errores de red, invalidación tras transferir, scroll infinito con `useInfiniteQuery`). *Cliente* → Zustand, persistido en AsyncStorage solo donde tiene sentido (sesión, token, preferencias).
- **Errores.** Todo fallo se normaliza a `AppError` (`network`, `timeout`, `not_found`, `validation`, `server`, `parse`) con textos amables; cada pantalla tiene skeleton, error con *Reintentar* y vacío.
- **Validación.** Zod en el borde de datos (respuestas HTTP) y reglas puras en `domain/transfer.ts`; props tipadas en todos los componentes con TypeScript estricto (`noUncheckedIndexedAccess`).

### Decisiones y trade‑offs

| Decisión | Por qué | Coste |
| --- | --- | --- |
| Opción A (JSON Server) **y** B (JSON en memoria) detrás del mismo puerto | La app corre sin configurar nada y también contra una API real por HTTP | Un adaptador extra (pequeño y probado) |
| Rutas propias en JSON Server para búsqueda y transferencias | JSON Server no soporta "OR" (origen o destino) ni operaciones atómicas de saldo | Dos endpoints que no son REST puro |
| Perfil activo en la sesión (`profileId`) y todas las consultas con la clave del perfil | Cambiar de perfil no requiere volver a entrar; la caché de cada perfil se reutiliza al volver a él y el borrador de transferencia se descarta | Las pantallas montadas reinician su estado local (p. ej. la tarjeta visible) al cambiar |
| Sin cuenta por defecto en transferencias | Evita enviar desde la cuenta equivocada; se elige el origen siempre (solo se preselecciona si vienes de "Transferir" de una cuenta) | Un toque más |
| Límite diario validado solo en "el servidor" | Permite simular un error realista de negocio en el resultado | — |
| Iconos de ingreso/egreso en vez de categorías | La app no puede saber de forma fiable la categoría del comercio | Menos color en las filas |
| `Modal` de RN para hojas inferiores, sin librerías de gestos | Menos dependencias nativas y bundle más pequeño, funciona en Expo Go | Sin arrastrar para cerrar |
| Comprobante con `expo-print` (HTML → PDF) + `expo-sharing` | "Descarga" real en el dispositivo sin backend | Es un PDF simulado |

## Requerimientos cubiertos

| Requerimiento | Dónde |
| --- | --- |
| RN/Expo + TypeScript, tipos y validación de props | Todo el proyecto, `tsconfig` estricto, Zod |
| Gestor de estado | Zustand + TanStack Query (`src/state`) |
| Manejo de errores, loaders/skeletons | `AppError`, `StateView`, `Skeleton`, `TransactionListSkeleton` |
| Entidades `Account`, `UserProfile`, `Transaction` | `src/domain/entities.ts` (campos exactos del enunciado + extras opcionales) |
| 1. Inicio: saldo, movimientos recientes, gráfico ingresos/gastos | `HomeScreen` (la tarjeta visible decide los movimientos mostrados) |
| 2. Búsqueda: fecha/tipo/monto, buscador, lista **o grilla**, paginación | `MovementsScreen`, `FiltersSheet`, `TransactionList` (scroll infinito, botón lista/grilla) |
| 3. Detalle: monto, fecha, tipo, descripción, cuentas, descargar comprobante | `TransactionDetailScreen` |
| 4. Selección de perfil activo, cuentas asociadas, sesión (bonus) | `ProfileSwitcherSheet` + `useProfileSwitcher`, `ProfileScreen`, FinToken, cerrar sesión |
| 5. Transferencias: origen/destino (propias o terceros), monto, concepto, confirmación, éxito/error | `TransferScreen`, `TransferResultScreen` |
| 6. Responsive 320×426 / 320×470 / 480×640 | `useResponsive` (clases small/normal/large: escala tipográfica, márgenes, columnas, ancho máx.) |
| Bonus: modo oscuro, Atomic Design, caché de consultas | Automático/Claro/Oscuro en Perfil; `components/`; TanStack Query |
| Pruebas | 117 tests (unitarias, integración de pantallas y del flujo FinToken), ~84 % de líneas; CI en GitHub Actions |

**Extras fuera del enunciado** (marcados como tal): flujo de activación FinToken, pantalla *Gastos*, *Productos*, ocultar saldos, QR de cobro (decorativo). *Pagar*, *Recargar*, *Abrir cuenta* y notificaciones muestran un aviso: no forman parte de la prueba.

### Accesibilidad

Etiquetas y roles en todos los controles, objetivos táctiles ≥ 44 pt, `accessibilityLiveRegion` en errores y resultados, el gráfico expone un resumen textual y cada mes se puede tocar para leer valores exactos, contraste revisado en ambos temas y escalado de fuente limitado a 1.6×.

## Pruebas

```bash
npm test               # 117 tests, ~4 s
npm run test:coverage
```

- **Dominio:** formato de dinero y fechas, búsqueda/filtros/paginación, totales mensuales, reglas de transferencia, comprobante.
- **Datos:** `HttpClient` (timeout, 404/422/503, JSON inválido), validación Zod del repositorio HTTP, `MockBank` (saldos, errores sin efectos secundarios), repositorio en memoria (latencia y fallos simulados).
- **Estado y UI:** sesión y cambio de perfil, código FinToken, PIN, filtros, tamaños responsive, `TransactionRow`, `FiltersSheet`.
- **Integración:** Inicio (incl. error sin conexión), Movimientos (filtros, búsqueda, vacío, navegación), Detalle, Transferencia (sin cuenta por defecto, saldo insuficiente, confirmación y éxito, rechazo por límite), Perfil (cambio de perfil activo), Inicio sin tarjetas y todo el onboarding.

Un test de la sesión encontró una colisión del hash del PIN entre semillas consecutivas; se corrigió en el mismo commit.

## CI

[GitHub Actions](.github/workflows/ci.yml) corre `typecheck`, `lint` y `test:coverage` en cada push a `main` y en cada PR, y sube el reporte de cobertura como artefacto.

## Deploy

[`deploy-web.yml`](.github/workflows/deploy-web.yml) exporta la versión web con `expo export` y la publica en GitHub Pages en cada push a `main`. `app.config.js` lee `EXPO_BASE_URL` para servirla bajo `/<repo>/`; en local la app sigue en la raíz. Usa los mocks en memoria (opción B), así que no necesita backend.

## Git

Commits con Conventional Commits en `main`. Para entregar: crea un repositorio en GitHub y `git remote add origin … && git push -u origin main`.
