/* El modelo entero de la app. Un solo objeto: es lo que se guarda en el
   navegador y es, literalmente, el archivo que el usuario se descarga. */

export const VERSION_DATOS = 1

export type FrecuenciaGasto = 'mensual' | 'quincenal' | 'bimestral' | 'anual'
export type FrecuenciaIngreso = 'mensual' | 'quincenal' | 'semanal'

/** Las claves del catálogo cerrado que tenían los gastos fijos ANTES de que
    «a qué pertenece esto» fuera una tarjeta — primero un catálogo cerrado
    propio, después una etiqueta de texto libre, y ahora un `tarjetaId`. Un
    JSON de cualquiera de las dos versiones viejas trae estas claves
    literales ('renta', 'transporte'…) y hay que traducirlas la primera vez
    que se leen, al migrar — ver `leerDatos`. */
const CATEGORIAS_FIJAS_HISTORICAS: { valor: string; texto: string }[] = [
  { valor: 'renta', texto: 'Renta o hipoteca' },
  { valor: 'servicios', texto: 'Servicios (luz, agua, internet)' },
  { valor: 'suscripcion', texto: 'Suscripciones' },
  { valor: 'transporte', texto: 'Transporte y coche' },
  { valor: 'salud', texto: 'Salud' },
  { valor: 'educacion', texto: 'Educación' },
  { valor: 'otro', texto: 'Otro' },
]

export type Perfil = {
  /** Lo que cae en la cuenta CADA VEZ que te pagan, no al mes. */
  ingreso: number
  frecuencia: FrecuenciaIngreso
  /** Días del mes en que te pagan. 31 se entiende como «último día». */
  diasDeCobro: number[]
  /** Solo cuando la frecuencia es semanal: 0 domingo … 6 sábado.
      Va en su propio campo a propósito: meter un día de la semana dentro de
      `diasDeCobro` obligaría a saber la frecuencia para entender el número. */
  diaSemanaCobro?: number
  /** Meses de gasto que quieres tener guardados por si truena algo. */
  colchonMeses: number
}

/** Una tarjeta es el catálogo entero de «a qué pertenece esto» — préstamos,
    gastos fijos y metas se LIGAN a una por `tarjetaId`, no por una etiqueta
    de texto aparte. No hace falta que sea una tarjeta de crédito de
    verdad: «Auto» o «Mamá» son tarjetas igual de válidas, solo que sin
    saldo revolvente — ver `esSoloEtiqueta`. Así el enganche del coche, su
    préstamo y lo que ahorras para él pueden vivir bajo la MISMA tarjeta y
    leerse como una sola cosa. */
export type Tarjeta = {
  id: string
  nombre: string
  limite: number
  saldo: number
  /** Tasa ANUAL en porcentaje (la que viene en el estado de cuenta). */
  tasaAnual: number
  /** Día del mes en que corta. */
  diaCorte: number
  /** Del corte a la fecha límite de pago. En México suelen ser 20. */
  diasParaPagar: number
  /** Lo que piensas abonarle al mes (no el mínimo del banco: el tuyo). */
  pagoMensual: number
}

/** Una tarjeta que sólo existe para agrupar — «Auto», «Mamá» — no genera ni
    su propio corte ni su propio cobro: no tiene saldo que cortar ni abono
    que cobrar. Sin este corte, cada una metería un «corta» falso al
    calendario cada mes, para un gasto que no existe. */
export function esSoloEtiqueta(t: Tarjeta): boolean {
  return t.limite <= 0 && t.saldo <= 0 && t.pagoMensual <= 0
}

/** Una deuda que se paga en mensualidades fijas y se acaba: los muebles a
    plazos, un préstamo familiar, los meses sin intereses de una compra.

    Es otra cosa que una deuda abierta, y por eso va aparte: aquí lo que se sabe
    es lo que COSTÓ y en cuántas, no lo que queda. Lo que queda se calcula con
    las mensualidades que ya pasaron — que es lo que permite dibujar el avance
    sin pedirle al usuario que actualice un saldo cada mes. */
export type Plazos = {
  /** Lo que costó en total. */
  total: number
  /** Cuántos pagos son. */
  pagos: number
  /** Cada cuándo cae uno. Mucha gente paga el día que le cae el dinero, no una
      vez al mes: por eso es un dato de la deuda y no una suposición. */
  cada: 'mes' | 'quincena'
  /** El primer pago, 'AAAA-MM-DD'. */
  inicio: string
}

export type Prestamo = {
  id: string
  nombre: string
  /** Lo que debes hoy. ⚠️ Solo manda en las deudas ABIERTAS: si hay `plazos`,
      el saldo se calcula y este campo se ignora (ver `saldoDe()`). */
  saldo: number
  tasaAnual: number
  pagoMensual: number
  diaPago: number
  /** Cuando está, la deuda es a plazos y tiene fecha de término. */
  plazos?: Plazos
  /** A qué tarjeta pertenece — ver el comentario en `Tarjeta`. */
  tarjetaId?: string
}

export type Fijo = {
  id: string
  nombre: string
  /** A qué tarjeta pertenece — ver el comentario en `Tarjeta`. Antes era un
      catálogo cerrado propio (`CATEGORIAS_FIJAS_HISTORICAS`) y luego una
      etiqueta de texto libre; un JSON de cualquiera de las dos versiones se
      migra al leerlo, ver `leerDatos`. */
  tarjetaId?: string
  /** Lo que cuesta en su periodo completo. Si lo pagas partido, sigue siendo
      el total: las partes se calculan, no se escriben. */
  monto: number
  frecuencia: FrecuenciaGasto
  diaPago: number
  /** Solo para bimestral y anual: el mes (1-12) en que toca pagar. */
  mesBase?: number
  /** Lo pagas en partes, una por cada vez que te pagan a ti, en vez de todo
      el día `diaPago`. Mucha gente parte la renta en dos mitades porque la
      paga con el dinero que va entrando, y sin esto la quincena en que cae
      el cargo entero sale carísima y la otra vacía — las dos mentira. */
  partidoPorCobro?: boolean
}

export type Meta = {
  id: string
  nombre: string
  objetivo: number
  ahorrado: number
  aportacion: number
  diaPago: number
  /** A qué tarjeta pertenece — ver el comentario en `Tarjeta`. */
  tarjetaId?: string
  /** Ver el comentario en `Fijo.partidoPorCobro` — misma idea: lo que
      apartas se reparte mitad y mitad entre tus quincenas en vez de salir
      entero un solo día. */
  partidoPorCobro?: boolean
}

export type Datos = {
  version: number
  perfil: Perfil
  tarjetas: Tarjeta[]
  prestamos: Prestamo[]
  fijos: Fijo[]
  metas: Meta[]
}

export const DATOS_VACIOS: Datos = {
  version: VERSION_DATOS,
  perfil: { ingreso: 0, frecuencia: 'quincenal', diasDeCobro: [15, 31], colchonMeses: 3 },
  tarjetas: [],
  prestamos: [],
  fijos: [],
  metas: [],
}

export const nuevoId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36)

/** Un JSON de fuera no es de fiar: puede venir de otra versión, editado a mano
    o de una pestaña con la app a medio actualizar. Esto lo deja utilizable o
    devuelve null; nunca deja entrar campos a medias. */
export function leerDatos(crudo: unknown): Datos | null {
  if (typeof crudo !== 'object' || crudo === null) return null
  const d = crudo as Partial<Datos>
  if (typeof d.version !== 'number') return null

  const num = (v: unknown, pordefecto = 0) => (typeof v === 'number' && isFinite(v) ? v : pordefecto)
  const texto = (v: unknown, pordefecto = '') => (typeof v === 'string' ? v : pordefecto)
  const lista = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])
  const tarjetaId = (v: unknown): string | undefined => (typeof v === 'string' && v ? v : undefined)

  // ⚠️ MIGRACIÓN: dos versiones de la app guardaron «a qué pertenece esto»
  // como texto en vez de un `tarjetaId` — primero un catálogo cerrado de
  // gastos fijos (`renta`, `transporte`…), después una etiqueta libre
  // (`categoria`) compartida. Las DOS se leen aquí y se convierten en
  // tarjetas de verdad, una por cada texto distinto, para que de ahí en
  // adelante todo cuelgue del mismo `tarjetaId` que usa el resto de la app.
  // El texto histórico de un gasto fijo es una CLAVE ('renta'), no lo que
  // se enseña; se traduce antes de usarlo como nombre de tarjeta.
  const nombreDeClaveHistorica = (v: unknown): string | undefined => {
    const t = typeof v === 'string' ? v.trim() : ''
    if (!t) return undefined
    return CATEGORIAS_FIJAS_HISTORICAS.find((c) => c.valor === t)?.texto ?? t
  }
  const textoLibre = (v: unknown): string | undefined => {
    const t = typeof v === 'string' ? v.trim() : ''
    return t || undefined
  }

  const tarjetasCrudas = lista<Partial<Tarjeta>>(d.tarjetas).map((t) => ({
    id: texto(t.id) || nuevoId(),
    nombre: texto(t.nombre, 'Tarjeta'),
    limite: num(t.limite),
    saldo: num(t.saldo),
    tasaAnual: num(t.tasaAnual),
    diaCorte: Math.min(31, Math.max(1, num(t.diaCorte, 1))),
    diasParaPagar: num(t.diasParaPagar, 20),
    pagoMensual: num(t.pagoMensual),
  }))

  // Una tarjeta nueva por cada texto viejo que no coincida ya con el nombre
  // de alguna — así «Mamá» escrito dos veces (en la renta y en la tarjeta)
  // acaba siendo la MISMA tarjeta, no dos.
  const porNombre = new Map(tarjetasCrudas.map((t) => [t.nombre, t.id]))
  const idDeNombre = (nombre: string): string => {
    const existente = porNombre.get(nombre)
    if (existente) return existente
    const id = nuevoId()
    tarjetasCrudas.push({
      id, nombre, limite: 0, saldo: 0, tasaAnual: 0, diaCorte: 1, diasParaPagar: 0, pagoMensual: 0,
    })
    porNombre.set(nombre, id)
    return id
  }
  // `tarjetaId` manda si ya viene (datos ya migrados); si no, se migra desde
  // el texto viejo que traiga ese objeto en concreto.
  const resolverTarjeta = (v: Partial<{ tarjetaId: unknown; categoria: unknown }>, viejo: (x: unknown) => string | undefined) =>
    tarjetaId(v.tarjetaId) ?? (viejo(v.categoria) ? idDeNombre(viejo(v.categoria)!) : undefined)

  const p = (d.perfil ?? {}) as Partial<Perfil>
  return {
    version: VERSION_DATOS,
    perfil: {
      ingreso: num(p.ingreso),
      frecuencia: (['mensual', 'quincenal', 'semanal'] as const).includes(p.frecuencia as FrecuenciaIngreso)
        ? (p.frecuencia as FrecuenciaIngreso)
        : 'quincenal',
      diasDeCobro: Array.isArray(p.diasDeCobro) && p.diasDeCobro.length
        ? p.diasDeCobro.map((x) => Math.min(31, Math.max(1, num(x, 1))))
        : [15, 31],
      diaSemanaCobro: p.diaSemanaCobro === undefined
        ? undefined
        : Math.min(6, Math.max(0, num(p.diaSemanaCobro, 5))),
      colchonMeses: num(p.colchonMeses, 3),
    },
    // ⚠️ Es la MISMA referencia que sigue recibiendo tarjetas nuevas de
    // `resolverTarjeta` mientras se migran préstamos, fijos y metas abajo —
    // un array no copia su contenido por guardar la variable aquí primero.
    tarjetas: tarjetasCrudas as Tarjeta[],
    prestamos: lista<Partial<Prestamo> & { categoria?: unknown }>(d.prestamos).map((p2) => ({
      id: texto(p2.id) || nuevoId(),
      nombre: texto(p2.nombre, 'Préstamo'),
      saldo: num(p2.saldo),
      tasaAnual: num(p2.tasaAnual),
      pagoMensual: num(p2.pagoMensual),
      diaPago: Math.min(31, Math.max(1, num(p2.diaPago, 1))),
      plazos: leerPlazos(p2.plazos),
      tarjetaId: resolverTarjeta(p2, textoLibre),
    })),
    fijos: lista<Partial<Fijo> & { categoria?: unknown }>(d.fijos).map((f) => ({
      id: texto(f.id) || nuevoId(),
      nombre: texto(f.nombre, 'Gasto'),
      tarjetaId: resolverTarjeta(f, nombreDeClaveHistorica),
      monto: num(f.monto),
      frecuencia: (['mensual', 'quincenal', 'bimestral', 'anual'] as const)
        .includes(f.frecuencia as FrecuenciaGasto) ? (f.frecuencia as FrecuenciaGasto) : 'mensual',
      diaPago: Math.min(31, Math.max(1, num(f.diaPago, 1))),
      mesBase: f.mesBase === undefined ? undefined : Math.min(12, Math.max(1, num(f.mesBase, 1))),
      partidoPorCobro: f.partidoPorCobro === true ? true : undefined,
    })),
    metas: lista<Partial<Meta> & { categoria?: unknown }>(d.metas).map((m) => ({
      id: texto(m.id) || nuevoId(),
      nombre: texto(m.nombre, 'Meta'),
      objetivo: num(m.objetivo),
      ahorrado: num(m.ahorrado),
      aportacion: num(m.aportacion),
      diaPago: Math.min(31, Math.max(1, num(m.diaPago, 1))),
      tarjetaId: resolverTarjeta(m, textoLibre),
      partidoPorCobro: m.partidoPorCobro === true ? true : undefined,
    })),
  }
}

/** Los plazos entran enteros o no entran. Un bloque a medias —con las
    mensualidades pero sin fecha de inicio— haría que el avance se calculara
    desde una fecha inventada, y eso se ve como un dato bueno. */
function leerPlazos(v: unknown): Plazos | undefined {
  if (typeof v !== 'object' || v === null) return undefined
  const p = v as Partial<Plazos>
  const total = typeof p.total === 'number' && isFinite(p.total) ? p.total : 0
  const pagos = typeof p.pagos === 'number' && isFinite(p.pagos) ? Math.round(p.pagos) : 0
  const inicio = typeof p.inicio === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.inicio) ? p.inicio : ''
  if (total <= 0 || pagos < 1 || !inicio) return undefined
  return { total, pagos, cada: p.cada === 'quincena' ? 'quincena' : 'mes', inicio }
}
