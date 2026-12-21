<p align="center"><img src="docs/banner.png" alt="FinBank: tu banco, en tu bolsillo" width="100%"></p>

<p align="center">
  <a href="https://laiaazapata.github.io/Finbank/"><b>Abrir la demo</b></a> ·
  <a href="#empieza-en-un-minuto">Correrla en local</a> ·
  <a href="#cómo-está-hecha">Cómo está hecha</a>
</p>

<p align="center">
  <a href="../../actions/workflows/ci.yml"><img src="../../actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="../../actions/workflows/deploy-web.yml"><img src="../../actions/workflows/deploy-web.yml/badge.svg" alt="Deploy"></a>
</p>

# FinBank

Tu banco en el teléfono: miras tus saldos de un vistazo, encuentras cualquier movimiento en segundos y envías dinero con un par de toques. Si manejas también las cuentas de tu negocio o la de tus hijos, cambias de perfil sin cerrar sesión.

| Inicio | Movimientos | Perfiles | Enviar | Modo oscuro |
| :---: | :---: | :---: | :---: | :---: |
| ![](docs/screens/home.png) | ![](docs/screens/movements.png) | ![](docs/screens/profiles.png) | ![](docs/screens/confirm.png) | ![](docs/screens/filters-dark.png) |

## Lo que puedes hacer

**Ver tu dinero de un vistazo.** El inicio suma lo que tienes disponible en pesos y en dólares, compara ingresos y gastos de los últimos meses y te muestra los últimos movimientos de la tarjeta que tengas en pantalla.

**Encontrar cualquier movimiento.** Buscas por comercio o concepto y filtras por ingresos o gastos, fecha (presets o un rango propio) y monto. La lista carga más resultados a medida que bajas, y la puedes ver como lista o como grilla.

**Revisar el detalle y guardar el comprobante.** Cada movimiento muestra monto, fecha, tipo, descripción y las cuentas involucradas, y el comprobante sale como una imagen con el diseño de FinBank, lista para guardar o mandar por WhatsApp.

**Enviar dinero.** Eliges desde qué cuenta sale (nunca hay una cuenta por defecto, así no te equivocas), a quién va (tus cuentas o contactos guardados), el monto y el concepto. Confirmas en una hoja inferior y ves el resultado al momento, tanto si sale bien como si el banco lo rechaza.

**Cambiar de perfil.** Personal, empresa o cuenta infantil: cada perfil tiene sus propias cuentas, tarjetas y movimientos. Cambias desde Perfil o tocando tu foto en el inicio.

**Entrar seguro.** La primera vez activas tu FinToken (código por SMS, PIN y Face ID) y después entras con Face ID o PIN. El token genera un código nuevo cada 30 segundos.

**Usarla a tu manera.** Tiene modo claro, oscuro o automático, puedes ocultar los saldos cuando estás en público y se adapta desde teléfonos pequeños (320×426) hasta pantallas grandes (480×640).

## Pruébala

La forma más rápida es la [demo web](https://laiaazapata.github.io/Finbank/). Se ve mejor desde el móvil o con la vista de dispositivo del navegador.

- **Código SMS:** `482916` (aparece como notificación). En la web, Face ID se da por aprobado.
- **Perfiles de ejemplo:**

  | Perfil | Tipo | Productos |
  | --- | --- | --- |
  | Claudia Martínez | Personal | Ahorros en pesos y en dólares, cuenta corriente, Visa •••• 4821 |
  | Estudio Creativo CM | Empresa | Corriente de operaciones, ahorros en dólares, Mastercard •••• 7305 |
  | Mateo Martínez | Cuenta infantil | Ahorro infantil; puede enviarle dinero a su mamá |

- **¿Quieres ver un rechazo?** Envía más de RD$50,000 desde *Ahorros pesos*: superas el límite diario.

## Empieza en un minuto

Necesitas Node 22.13+ y, para el teléfono, [Expo Go](https://expo.dev/go) (SDK 58).

```bash
npm install
npm start        # i = iOS · a = Android · w = web
```

No hace falta levantar ningún backend: por defecto la app trae sus datos integrados.

<details>
<summary><b>Con la API mock (JSON Server)</b></summary>

```bash
cp .env.example .env.local   # EXPO_PUBLIC_API_URL=http://localhost:3001 (en un teléfono, la IP de tu PC)
npm run dev                  # API en el puerto 3001 + Expo
```

`npm run api` levanta solo la API. Variables: `PORT` (3001), `DELAY` en ms (400) y `FAIL_RATE` de 0 a 1 para provocar errores 503 y ver los estados de error. `EXPO_PUBLIC_FAIL_RATE=0.5 npm start` hace lo mismo sin API.

| Endpoint | |
| --- | --- |
| `GET /profiles`, `/profiles/:id` | Perfiles |
| `GET /accounts?ownerId=` | Cuentas de un perfil |
| `GET /cards`, `/beneficiaries?ownerId=` | Tarjetas y contactos guardados |
| `GET /transactions/:id` | Un movimiento |
| `GET /transactions/search?accountId=&q=&direction=&type=&dateFrom=&dateTo=&minAmount=&maxAmount=&page=&pageSize=` | Búsqueda con filtros y paginación |
| `POST /transfers` | Transferencia (`201`, o `422 { code, message }`) |

Los datos viven en [`data/`](data) y se regeneran con `npm run mocks:generate`. Las fechas se ajustan al arrancar para que el movimiento más reciente siempre sea de ayer.
</details>

<details>
<summary><b>Expo Go se queda cargando en el teléfono</b></summary>

Casi siempre es la red: el teléfono no llega a tu PC.

1. Usa el túnel, que funciona aunque estén en redes distintas: `npm run start:tunnel`.
2. O pon los dos en la misma Wi‑Fi, permite Node.js en el firewall (puerto 8081) y usa `npm run start:lan`.
3. Comprueba que Expo Go sea compatible con SDK 58.
</details>

| Script | |
| --- | --- |
| `npm start` · `npm run dev` | App · API + app |
| `npm test` · `npm run test:coverage` | Tests · con cobertura |
| `npm run typecheck` · `npm run lint` | TypeScript · ESLint |
| `npm run check` | Las tres comprobaciones juntas |

## Cómo está hecha

**Stack:** React Native 0.88 + Expo SDK 58 · TypeScript estricto · Expo Router · Zustand · TanStack Query · Zod · JSON Server · Jest + React Native Testing Library.

```
src/
  domain/      Entidades, esquemas Zod y reglas de negocio puras (búsqueda, totales, validación de envíos, comprobante)
  data/        Dos fuentes intercambiables detrás del puerto BankRepository: HTTP y datos integrados
  state/       Sesión, preferencias y borrador de envío (Zustand) + consultas (TanStack Query)
  components/  Atomic Design: atoms → molecules → organisms
  screens/     Pantallas
  app/         Rutas de Expo Router
server/        JSON Server, que reutiliza las mismas reglas de domain/
```

- **Las pantallas no saben de dónde vienen los datos.** Solo hablan con `BankRepository`. Si hay `EXPO_PUBLIC_API_URL`, se usa HTTP; si no, los datos integrados. El servidor importa la misma lógica, así que filtros, paginación y validaciones se comportan igual en los dos casos.
- **Estado del servidor y estado de la app, por separado.** TanStack Query se encarga de la caché (60 s), los reintentos ante fallos de red, el scroll infinito y la invalidación después de enviar. Zustand guarda la sesión, el token y las preferencias, y solo persiste lo necesario.
- **Cada consulta va atada al perfil activo**, así que al cambiar de perfil cada pantalla muestra lo suyo y la caché del perfil anterior queda lista por si vuelves.
- **Los errores se ven como mensajes amables.** Todo fallo se convierte en un `AppError` (sin conexión, tiempo agotado, no encontrado, validación…) y cada pantalla tiene su skeleton, su estado vacío y su botón de reintentar.
- **Validación en los bordes.** Zod revisa cada respuesta HTTP y las reglas de envío (saldo, origen distinto del destino, monto válido) son funciones puras y probadas.

<details>
<summary><b>Decisiones y trade‑offs</b></summary>

| Decisión | Por qué | Coste |
| --- | --- | --- |
| API HTTP y datos integrados detrás del mismo puerto | Corre sin configurar nada y también contra una API real | Un adaptador más (pequeño y probado) |
| Rutas propias en JSON Server para búsqueda y envíos | JSON Server no hace "origen o destino" ni actualiza saldos de forma atómica | Dos endpoints que no son REST puro |
| Sin cuenta por defecto al enviar | Evita enviar desde la cuenta equivocada | Un toque más |
| El límite diario lo valida el servidor | Permite mostrar un rechazo real del banco | — |
| Iconos de entrada/salida en vez de categorías | La app no puede saber con certeza la categoría de un comercio | Menos color en las filas |
| Hojas inferiores con el `Modal` de React Native | Sin dependencias nativas extra, funciona en Expo Go | No se cierran arrastrando |
| Comprobante como imagen a partir de un SVG (`receiptSvg`) | Un solo diseño para la vista previa y la descarga: en web se dibuja en un canvas y en el teléfono se captura con `react-native-view-shot` y se comparte | En web usa fuentes del sistema en lugar de Poppins |
</details>

### Calidad

- **117 tests** (~84 % de líneas): reglas de dominio, adaptadores de datos, stores, componentes y flujos completos de pantalla (inicio, búsqueda, detalle, envío con éxito y con rechazo, cambio de perfil y activación del FinToken).
- **CI** en GitHub Actions: typecheck, lint y tests con cobertura en cada push y en cada PR.
- **Deploy** automático de la versión web a GitHub Pages en cada push a `main`.
- **Accesibilidad:** etiquetas y roles en todos los controles, áreas táctiles de 44 pt o más, avisos de error y resultado para lectores de pantalla, un resumen en texto del gráfico y buen contraste en los dos temas.
