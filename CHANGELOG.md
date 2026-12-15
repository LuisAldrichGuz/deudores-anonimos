# Bitácora

Qué entró y qué salió en cada versión.

## 3.4.0 — 2026-12-14

### Entró

- **Total, junto a Pagas y Ahorras**, al filtrar por tarjeta en Inicio —
  Pagas y Ahorras se quedan separados, pero Total los suma para
  «¿cuánto me cuesta esta categoría entera?», sin que lo tengas que sumar
  tú. `RuedaDeCategorias` gana `horizontal`: la rueda a la izquierda y su
  leyenda a los lados, como ya estaba ordenado el resto del panel.
- **Filtro de tarjetas con el mismo tamaño que el selector de periodo**
  (`FiltroTarjetas`, nuevo, compartido entre Inicio y Estadísticas) — antes
  eran chips chiquitos, perdidos.

### Corrigió

- **Cada ficha de Fijos/Préstamos/Ahorro repetía la categoría dos veces**:
  un resumen arriba del header y, otra vez, el chip de cada fila. Se quitó
  el de arriba — cada fila ya dice de quién es.

## 3.3.0 — 2026-12-14

### Corrigió

- **El medidor de Inicio dibujaba DOS círculos** (el aro de % y, aparte, el
  pastel por categoría) — se veía como si uno sobrara. Ahora es una sola
  rueda: el 100% es tu ingreso de la ventana, cada rebanada es una
  categoría, y lo que no se categorizó se ve como el tramo sin pintar — el
  % va en el centro, igual que antes.
- **La paleta de categorías no se distinguía**: eran seis tonos de tierra
  casi iguales. Ahora son diez colores de verdad separados en matiz —rojo,
  naranja, mostaza, oliva, verde azulado, azul, índigo, púrpura, magenta,
  marrón—, rojo primero.
- **El total al filtrar por tarjeta sumaba deuda y ahorro en un solo
  número**, lo que lo hacía ver incompleto o mal calculado. Ahora enseña
  «Pagas» y «Ahorras» aparte, los dos siempre visibles aunque alguno sea
  $0 — para que quede claro que no se perdió nada, no para adivinar cuál
  de los dos faltaba.

## 3.2.0 — 2026-12-14

### Entró

- **El % gastado y el reparto por categoría en el mismo panel de Inicio**:
  antes de hoy eran dos cosas que se pisaban (el pastel tapaba el aro, o
  repetían el mismo total). Ahora conviven — el aro arriba, el pastel abajo,
  cada rebanada con su % — sin ningún número dos veces.
  `RuedaDeCategorias` gana `totalEnCentro` para poder apagar el total
  cuando ya está escrito arriba, en la misma tarjeta.
- **Total destacado al filtrar por tarjeta en Inicio**: «Mamá esta
  quincena: $10,378» — un solo número, sin sumar a mano las casillas de
  Fijos y Préstamos. El ahorro no entra en esa suma: eso no se transfiere,
  se aparta.

### Corrigió

- **«Lo que cae cada mes» no decía de qué año era cada barra** — con más de
  doce columnas un «ene» podía ser éste o el del año que sigue. Ahora la
  primera columna y cada enero llevan el año.

## 3.1.0 — 2026-12-14

### Entró

- **Filtro por tarjeta en Inicio**: los mismos chips de Estadísticas, pero
  sobre la ventana de tiempo que estés viendo — tocas «Mamá» y la lista se
  reduce a lo suyo, con el subtotal y las tres casillas recalculados.
- **Cada fila ya dice CUÁNDO cae**, no sólo cuánto — antes había que
  adivinarlo nada más por estar parado en «1-15 dic».
- **Botón «Hoy»**: después de navegar con las flechas, un toque regresa al
  periodo en que estás parado de verdad — antes había que darle a la
  flecha de vuelta hasta encontrarlo.
- **Unidad «Año»**, junto a semana/quincena/mes, para ver el total del año
  completo.

## 3.0.0 — 2026-12-14

La categoría deja de ser una etiqueta de texto suelta: ahora es una
**tarjeta de verdad**, ligada por `tarjetaId`.

### Entró

- **«A qué pertenece esto» ahora es un select sobre tus tarjetas reales**,
  no un campo de texto con sugerencias. Préstamos, gastos fijos y metas
  eligen una de `datos.tarjetas`; «+ Nueva tarjeta…» crea una de verdad al
  momento (aunque sea de las que solo agrupan, sin saldo ni corte) y se
  liga ahí mismo — la próxima vez que se abra el campo en cualquier otro
  lado, ya está en la lista. `CampoTarjeta`, reemplaza a `CampoCategoria`.
- **Una tarjeta puede nacer sólo para agrupar** («Auto», «Mamá»), sin
  límite ni corte real — `esSoloEtiqueta`. No genera su propio cobro ni
  aparece con los campos de una tarjeta de crédito que no tiene.
- Migración automática: un JSON con la categoría vieja (de texto libre o,
  más atrás, el catálogo cerrado de gastos fijos) crea las tarjetas que
  falten al leerlo y liga todo por `tarjetaId` — no hace falta tocar el
  archivo a mano.

### Corrigió

- **El medidor de Inicio repetía el mismo total dos veces** (en
  «Comprometido» y otra vez en el centro del pastel) y tapaba el % de
  gastado bajo un diagrama de colores. Vuelve a ser un solo aro con un solo
  número: el % en el aro, el peso en el texto.
- **El reparto por categoría enseñaba un % por rebanada que nadie pidió**:
  ahora sólo nombre y monto.

## 2.4.0 — 2026-12-14

### Entró

- **Diagrama de pastel de verdad**: `RuedaDeCategorias` pinta una rebanada
  por categoría, cada una de su color y con su leyenda — ya no una barra
  horizontal ni un aro de un solo tono. Vive en el Resumen (reemplaza el aro
  de «gastado» en cuanto hay algo categorizado) y en las dos gráficas de
  Estadísticas.
- **Categoría: un select de verdad**, no un campo de texto con sugerencias.
  «+ Nueva categoría…» abre el campo para escribir una que no existe.
- **Meses, no «cuántos pagos»**, al armar una deuda a plazos: 12 meses son
  12 meses, se paguen de un jalón o repartidos en 24 quincenas — la app
  calcula sola cuántos abonos hacen falta, y los recalcula si cambias de
  mensual a quincenal sin que tengas que hacer la cuenta.
- **Las metas de ahorro también se pueden repartir mitad y mitad** entre tus
  quincenas, igual que ya podían los gastos fijos — para quien tiene una
  quincena más floja que otra.

## 2.3.0 — 2026-12-14

Rediseño del catálogo de categorías: deja de ser propio de tarjetas,
préstamos y metas — los gastos fijos entran a la misma bolsa, y Estadísticas
gana un filtro para ver cuánto es de cada una.

### Entró

- **Los gastos fijos ya usan la categoría libre**, la misma que tarjetas,
  préstamos y metas. Antes tenían su propio catálogo cerrado (renta,
  servicios, suscripción…); ahora puedes ponerle «Mamá» a la renta y a la
  tarjeta que le debes, y se leen como una sola cosa. Un JSON viejo con las
  claves de antes se traduce solo al cargarlo.
- **Filtro de categoría en Estadísticas**: una fila de chips («Todas», y
  cada categoría que ya usaste) y, al elegir una, tres cifras aparte —
  Debes, Ahorrado y Fijo al mes— para esa categoría. Nunca sumadas en un
  solo número: así no se confunde el coche-deuda con el coche-ahorro.
  `resumenDeCategoria`, en `shared/finanzas/estadisticas.ts`.

## 2.2.2 — 2026-12-14

### Entró

- **Subtotal por categoría dentro de cada ventana de tiempo**: en el Resumen,
  la ficha de Tarjetas o de Préstamos ya enseña «Auto · $X» junto a «Tarjeta
  de mamá · $Y» — antes había que sumar a ojo cuánto de esa quincena o ese
  mes era de cada cosa.

### Corrigió

- **El campo de categoría no parecía un selector**: las sugerencias sólo
  salían si ya habías escrito algo, así que en el celular se veía como un
  campo de texto cualquiera. Ahora se abre al tocarlo, con todo lo que ya
  usaste a la vista.

## 2.2.1 — 2026-12-14

### Corrigió

- **«Deuda / ingreso» contaba un pago de liquidación como si saliera TODOS
  los meses**: sumaba a mano el `pagoMensual` de cada préstamo vivo, y ese
  campo en un pago único (liquidar el resto de un financiamiento de un
  jalón) guarda el monto COMPLETO — con eso puesto, el ratio se iba a
  cientos por ciento el mes que no tocaba. Ahora sale del mismo calendario
  de eventos que usa el resto de la pantalla, así que sólo cuenta en el mes
  en que de verdad cae.
- **«En qué está tu deuda» ahora agrupa por categoría** («Auto», «Tarjeta de
  mamá»…) en vez de listar cada compra: antes el color de cada barra no
  decía a qué correspondía y no había forma de ver el total de un tipo de
  deuda filtrado del resto. `repartoDeDeuda` se volvió
  `repartoDeudaPorCategoria`.

## 2.2.0 — 2026-12-14

Separar tarjeta de préstamo no bastaba: dentro de «Préstamos» seguía sin
haber forma de decir a qué pertenece cada deuda (el coche, una tarjeta
departamental, lo que sea).

### Entró

- **Categoría libre en tarjetas, préstamos y metas**: un campo de texto con
  autocompletar que sugiere lo que ya usaste en CUALQUIERA de los tres, así
  que un préstamo y la meta de ahorro que le corresponde pueden llevar la
  misma etiqueta («Auto») y leerse como una sola cosa aunque vivan en listas
  distintas. Se ve como etiqueta junto al nombre en Resumen, Pagos y
  Estadísticas. `CampoCategoria`, en `shared/ui/`.
- `categoriasUsadas(datos)`: la bolsa de etiquetas ya usadas, en
  `shared/almacen/datos.ts` — no hay catálogo que mantener, lo arma el uso.

### Corrigió

- **El desplegable de sugerencias se cerraba solo al escribir**: el campo
  pasaba el valor tecleado de vuelta al `value` controlado del autocompletar
  en cada tecla, y MUI cierra el menú en cuanto ese valor cambia por fuera.
  Ahora lo tecleado vive en un estado propio y sólo se avisa al elegir una
  opción o al salir del campo.

## 2.1.0 — 2026-12-14

Tarjeta y préstamo dejan de verse como un solo cajón de «Deudas»: hasta ahora
se sumaban juntos y no había forma de saber cuánto era de cuál — el pendiente
exacto para quien está por meter un préstamo nuevo (un coche, por ejemplo) y
quiere verlo aparte de sus tarjetas.

### Entró

- **Resumen por tipo**: en la portada, Fijos, Tarjetas y Préstamos son tres
  cajas aparte en vez de un «Deudas» que mezclaba tarjeta con préstamo.
- **Desglose del gasto fijo por categoría** en Estadísticas, igual que ya
  existía para la deuda: ahí se ve cuánto cuestan de verdad las suscripciones,
  aparte de la renta y los servicios.
- `CasillaDato`: la cifra con rótulo y barra que ya usaba Estadísticas pasó a
  compartida — la fila nueva de tres cajas se truncaba con `Medidor`, pensado
  para una sola caja ancha, no tres angostas.

### Corrigió

- **El reparto de la deuda y el ratio deuda/ingreso de Estadísticas sólo
  contaban préstamos**: una tarjeta con saldo no entraba en esa cuenta, así
  que el % de deuda salía más sano de lo que era.

## 2.0.0 — 2026-09-12

Rediseño completo y un modelo de deuda nuevo. La app pasó de cinco pantallas a
tres y de una paleta verde a un neutro oscuro.

### Entró

- **Deudas a plazos fijos**: se guarda lo que costó, en cuántos pagos, cada cuándo
  y desde cuándo — el saldo y el avance SE CALCULAN con la fecha, así nadie tiene
  que actualizar un número cada mes. Con periodicidad **mensual o quincenal**.
- **Pagos que siguen tu nómina**: una deuda o un gasto fijo se puede pagar cuando
  te cae el dinero, repartido entre tus días de cobro, en vez de un cargo entero
  un día suelto. La renta partida en dos mitades deja de inflar una quincena y
  vaciar la otra.
- **Cursor de tiempo**: semana, quincena o mes, navegable con flechas. TODO se
  recalcula a esa fecha —los totales, el avance de cada deuda, la barra global—,
  así que se puede ver cómo vas a estar dentro de tres quincenas.
- **Línea de tiempo por deuda**: una barra por mes, partida a la mitad si pagas
  por quincena, con el ancho proporcional a los pagos que caen en cada mes.
- **Pantalla de estadísticas**: aros de gastado y libre, fecha exacta de salida,
  lo que cae cada mes hasta entonces, ratio deuda/ingreso, reparto de la deuda y
  cuáles caen primero.
- **Grafito**: paleta neutra con tres acentos de la misma luminosidad y croma
  (solo cambia el tono), Instrument Sans para la interfaz y JetBrains Mono
  tabular para toda cifra. Entrada escalonada, aros y barras que se llenan una
  vez, todo apagado con `prefers-reduced-motion`.
- **Navegación abajo**, con el botón de añadir en medio: esto se usa con una mano.
- **Instalación en iOS**: `apple-mobile-web-app-capable` y sus hermanas. Sin
  ellas el icono se ponía en la pantalla de inicio pero la app abría dentro de
  Safari, con su barra encima.
- **Caché de producción por capas**: un año e `immutable` para lo que lleva hash,
  30 días para los iconos, y `no-cache` para el `index.html`, el service worker y
  el manifiesto — los tres que deciden si el usuario ve una versión nueva.
- **Pegar el JSON en vez de elegir un archivo**: en el celular el selector de
  archivo es lo que falla (muchos gestores de Android no reconocen un `.json`),
  así que ahora hay un cuadro para pegarlo, en bienvenida y en ajustes.

### Corrigió

- **La barra de deuda pagada contaba también las ya liquidadas**: el porcentaje
  sólo subía y no decía nada de la situación actual; ahora cuenta sólo las
  deudas vivas, y el total histórico pasó a su propia tarjeta en Estadísticas.
- **Las fuentes se bloqueaban por la CSP**: Vite las incrustaba como `data:` por
  ser pequeñas, y `font-src 'self'` las rechazaba sin avisar; ahora salen como
  archivo aparte, cacheado por su hash.

### Salió

- Las pantallas de **calendario** y de **plan de salida** (avalancha y bola de
  nieve), el **semáforo de tres barras**, el **fondo de emergencia** y los **datos
  de ejemplo**: la app hacía muchas cosas a medias en vez de pocas bien.
- `@mui/x-charts` y `react-icons`: las barras y los aros son SVG y CSS. La
  precarga bajó de 1.2 MB a 775 KB.
- `panorama.ts`, `periodos.ts`, `estrategias.ts`, `ListaDePagos`, `TarjetaDato` y
  una docena de funciones que se quedaron sin consumidor.
- Los textos de ayuda bajo los campos, las leyendas de colores y los pies
  explicativos de cada tarjeta.

## 1.0.0 — 2026-09-12

Primera versión pública.

### Entró

- **Resumen**: dinero comprometido de la próxima quincena, semáforo de salud
  (comprometido, pago de deuda e uso de línea), reparto por periodo de cobro con
  sugerencia de qué pago mover, próximos pagos y fondo de emergencia.
- **Calendario**: mes propio con varios marcadores por día (corte, pago de tarjeta,
  mensualidad, gasto fijo y ahorro), detalle del día y el mes completo en lista.
- **Mis pagos**: alta, edición y borrado de tarjetas, deudas, gastos fijos y metas
  de ahorro, las cuatro sobre un mismo componente genérico.
  - Tarjetas: uso de la línea, intereses que se van al mes, días sin intereses si
    compras hoy y el mejor día para comprar.
  - Gastos fijos con frecuencia mensual, quincenal, bimestral o anual, y prorrateo
    mensual de los que no se pagan cada mes.
- **Plan**: simulador de salida de deudas con avalancha y bola de nieve contra la
  referencia de no cambiar nada, deslizador de abono extra, gráfica comparativa y
  el orden de ataque paso por paso.
- **Ajustes**: perfil de ingreso (mensual, quincenal o semanal), tema claro/oscuro/
  automático, instalación de la app, descarga e importación del JSON y borrado.
- **PWA** instalable y offline, con alcance `/deudas/`.
- **Puerto de persistencia** (`AlmacenDeDatos`) con adaptador de navegador, pensado
  para que un backend sea un archivo nuevo y ningún cambio en la app.
- Documentación: arquitectura, calidad, seguridad y guía para integrar un backend.

### Salió

- `@mui/x-date-pickers` y `dayjs`: el calendario de la librería solo admite un
  marcador por día. El mes escrito a mano da lo que hacía falta y quita dos
  dependencias.
- Tailwind CSS: se reemplazó por el tema de MUI antes del primer commit. Mantener
  dos sistemas de estilo es pelearse con la especificidad en cada componente.
