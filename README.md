# Terratio · Monitoreo de lotes offline

PWA para cargar monitoreos de plagas en el lote sin señal.

- **App:** https://terratio-technical-test.vercel.app
- **API:** https://terratio-technical-test.onrender.com (en el plan gratuito tarda ~50 s en despertar tras estar inactiva)

## Cómo levantarlo en local

Hace falta Docker, Node 24 o más nuevo y pnpm (`corepack enable` instala la versión del repo).

**1. Base y API**

```bash
docker compose up --build
```

Levanta PostgreSQL con PostGIS y la API en http://localhost:4000. Al arrancar, la API corre las migraciones y carga
los 5 lotes de `api/data/lotes.geojson`.

**2. App**, en otra terminal:

```bash
pnpm install
cp web/.env.example web/.env.local
pnpm --filter web dev
```

Queda en http://localhost:3000.

### Probar sin estar en el campo

La app trae dos herramientas, arriba del mapa:

- **Simular ubicación:** se elige uno de los 5 puntos de prueba del PDF o se cargan latitud, longitud y precisión a
  mano. Con **Volver al GPS** se apaga.
- **Trasladar los lotes a mi ubicación:** mueve los 5 lotes alrededor del GPS real, para caminar y ver cómo cambia
  el lote detectado. Con **Volver a los lotes originales** se apaga.

### Probar sin conexión

`pnpm --filter web dev` no incluye el service worker, así que la app no abre sin señal. Para probarlo, usá la
versión de producción:

```bash
pnpm --filter web build
pnpm --filter web start
```

Para instalarla en un celular hace falta HTTPS: lo más simple es usar la app deployada.

### Tests y chequeos

Los tests de la API usan la base de `docker compose`:

```bash
cp api/.env.example api/.env
pnpm test
pnpm lint
pnpm typecheck
```

## Sincronización

**Por qué no duplica.** Cada carga lleva un id que la app genera en el teléfono al guardarla. La API la inserta con
`ON CONFLICT (id) DO NOTHING`: si llega dos veces, la segunda no crea otra fila y responde 200 en vez de 201. Así,
si la red se corta después de que el servidor guardó la carga, la app la reenvía con el mismo id y no se duplica.

**Por qué no se pierde.** La app guarda la carga en IndexedDB apenas se confirma, y la marca "sincronizada" solo cuando la API
responde 200 o 201.

**Cuándo se envía.** La app envía al abrir, al volver al frente, al volver la señal, al guardar, con el botón y cada 30 s
si hay pendientes. iOS no tiene Background Sync, así que con la app cerrada no se envía.

**Según la respuesta.** La app envía de a una carga por vez y decide qué hacer según lo que contesta la API:

| Respuesta              | La carga     | Y después                                        |
| ---------------------- | ------------ | ------------------------------------------------ |
| 200 o 201              | Sincronizada | Sigue                                            |
| Sin señal o 429        | Pendiente    | Frena                                            |
| Más de 60 s, 5xx o 408 | Pendiente    | Sigue con la próxima                             |
| Otro 4xx               | Error        | Sigue con la próxima; solo el botón la reintenta |

**Dos envíos a la vez.** Decidí que, si hay un envío en curso, haya como máximo uno esperando. Los avisos (nuevas peticiones de envío) que llegan se suman al que está esperando, y ese busca las cargas pendientes recién cuando arranca, o sea, cuando le toca su turno. Esto evita que dos envíos manden la misma carga al mismo tiempo y gastar datos y batería de más con poca señal. Los duplicados en la base los evita la API con el id; esto solo evita el envío repetido.

## Precisión del GPS y bordes

El GPS no da un punto exacto, sino un punto con un error de hasta X metros (la precisión). Cerca de un borde, con el punto solo no alcanza: podés estar en cualquiera de los dos lotes. Por eso la app no asigna el lote a ciegas.

Para tener el menor error posible, la app le pide al teléfono la ubicación de alta precisión (`enableHighAccuracy`), que usa el chip GPS. Gasta más batería, pero reduce los casos dudosos.

Es candidato todo lote que contiene el punto o que está a menos de `accuracy` metros de él. Según los candidatos:

- **Un solo candidato y el punto está adentro:** se asigna solo.
- **Cualquier otro caso con candidatos:** no se asigna. La app muestra "Lote sin confirmar. Puede ser: A o B" (o el candidato único si está afuera) y el usuario elige en el selector del formulario.
- **Ningún candidato:** "Fuera de todo lote".

Con los 5 puntos de prueba del PDF:

| Punto                        | Precisión | Resultado                         |
| ---------------------------- | --------- | --------------------------------- |
| Centro de La Loma 1          | 10 m      | La Loma 1                         |
| Borde La Loma 1 / La Loma 2  | 30 m      | Sin asignar: La Loma 1 o 2        |
| Centro de Callejón           | 10 m      | Callejón                          |
| Centro de Callejón, GPS malo | 100 m     | Sin asignar: Callejón o La Loma 2 |
| Entre lotes, en el camino    | 10 m      | Fuera de todo lote                |

Además, decidí que, estando afuera de todos los lotes pero con uno al alcance de la precisión, tampoco se asigne. En vez de decir "fuera de todo lote", la app deja el lote sin confirmar y muestra los lotes al alcance, del más cercano al más lejano.

## Limitaciones de las PWA en iOS

| Limitación                                                                                          | Qué hice / qué haría                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No hay Background Sync: con la app cerrada no se puede enviar                                       | La app envía mientras está abierta y a la vista. Con más tiempo, probaría una app nativa que use las tareas en segundo plano de iOS, aunque el sistema decide cuándo corren y no las garantiza, así que tampoco sería una solución completa |
| Safari puede perder los Blobs (archivos guardados como objetos del navegador) en IndexedDB          | La app guarda la foto como `ArrayBuffer` (los bytes) y arma el archivo recién al enviar                                                                                                                                                     |
| El navegador puede borrar los datos si falta espacio                                                | La app pide almacenamiento persistente (`navigator.storage.persist()`); es un pedido y puede rechazarse                                                                                                                                     |
| La app instalada no busca una versión nueva al volver de segundo plano, porque no recarga la página | La app busca una versión nueva cada vez que vuelve al frente, y el usuario elige cuándo actualizar                                                                                                                                          |
| Con el permiso de ubicación rechazado, la app no puede volver a pedirlo                             | Hoy la app muestra un mensaje para que lo habilite y reabra la app. Con más tiempo, haría un modal que explique cómo activarlo                                                                                                              |
| iOS no muestra un cartel de instalación                                                             | No lo resolví. Con más tiempo, agregaría un aviso con los pasos                                                                                                                                                                             |

## Qué dejé afuera y qué haría con más tiempo

| Qué dejé afuera                                                      | Qué haría                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ver el historial sin señal                                           | Hoy la app muestra un aviso con un botón para reintentar. Lo dejé afuera porque una copia guardada podría estar desactualizada (por ejemplo, si cambian los lotes o se suman cargas nuevas) y habría que decidir cómo mostrarlo. Con más tiempo, guardaría en el teléfono una copia de cada historial consultado, con su fecha.                                                                                           |
| Ver la foto en el historial                                          | Hoy solo indica "con foto": la foto pesa mucho y el historial tiene que cargar rápido con poca señal. Como la foto está guardada en la base de datos, agregaría `GET /monitoring-records/:id/photo` para pedirla solo al tocar la carga.                                                                                                                                                                                  |
| Fotos en almacenamiento externo                                      | Guardo la foto en PostgreSQL, en una columna `bytea` de la misma fila de la carga, así se guarda todo junto o nada y no se pierde al reiniciarse el servidor (en el plan gratuito de Render el disco local se borra en cada reinicio). La app la comprime antes de guardarla en el teléfono (1600 px de lado máximo, en JPEG). En producción usaría almacenamiento externo, por ejemplo Amazon S3 o Google Cloud Storage. |
| Mapa sin señal con una política que lo permita                       | La app guarda los tiles (las piezas de imagen que arman el mapa) de OpenStreetMap que el usuario ya miró, para que el mapa se vea sin señal, aunque su política no permite el uso offline. En producción cambiaría de proveedor o serviría tiles propios, y precargaría la zona de los lotes.                                                                                                                             |
| Aviso si el lote elegido no es el del GPS                            | Hoy el lote se precarga según el GPS y se puede cambiar sin avisar. Con más tiempo, al guardar avisaría si el lote elegido no coincide con el detectado ("Elegiste El Bajo, pero el GPS indica La Loma 1. ¿Guardar igual?"), con la detección que ya existe.                                                                                                                                                              |
| Editar una carga en error                                            | Hoy solo se puede reintentar el envío. Agregaría poder corregir la carga.                                                                                                                                                                                                                                                                                                                                                 |
| Carga con foto que no termina de subir                               | La app envía los datos y la foto juntos, y corta el envío a los 60 s. Con una señal muy mala, una carga con foto pesada puede quedar pendiente. Con más tiempo, subiría primero los datos y después la foto, para que la carga llegue aunque la foto tarde.                                                                                                                                                               |
| Más tests y autenticación (fuera de alcance según la prueba técnica) | Hay tests de la sincronización, de la detección del lote y de la API. Con más tiempo invertiría en probar el traslado de lotes y en una prueba en un navegador real, con y sin señal (Playwright). Hoy la API es pública y sin login: también invertiría en login y permisos.                                                                                                                                             |
