/* El modelo entero de la app. Un solo objeto: es lo que se guarda en el
   navegador y es, literalmente, el archivo que el usuario se descarga. */

export const VERSION_DATOS = 1

export type FrecuenciaGasto = 'mensual' | 'quincenal' | 'bimestral' | 'anual'
export type FrecuenciaIngreso = 'mensual' | 'quincenal' | 'semanal'

/** Las claves del catálogo cerrado que tenían los gastos fijos ANTES de que
    la categoría fuera libre y compartida con tarjetas, préstamos y metas.
    Ya no restringen nada — un gasto fijo acepta cualquier texto, igual que
    los demás—, pero una versión vieja de la app guardó estas claves
    literales ('renta', 'transporte'…) y hay que traducirlas la primera vez
    que se leen o un JSON viejo enseña «renta» en vez de «Renta o
    hipoteca». Ver `categoriaFijo`, dentro de `leerDatos`. */
const CATEGORIAS_FIJAS_HISTORICAS: { valor: string; texto: string }[] = [
  { valor: 'renta', texto: 'Renta o hipoteca' },
  { valor: 'servicios', texto: 'Servicios (luz, agua, internet)' },
  { valor: 'suscripcion', texto: 'Suscripciones' },
  { valor: 'transporte', texto: 'Transporte y coche' },
  { valor: 'salud', texto: 'Salud' },
  { valor: 'educacion', texto: 'Educación' },
  { valor: 'otro', texto: 'Otro' },
]

/** Las sugerencias con las que arranca un gasto fijo nuevo, antes de que el
    uso meta las suyas — ver `categoriasUsadas`. Sin esto, alguien que
    todavía no ha escrito nada no ve ni «Renta» como ejemplo. */
export const SUGERENCIAS_FIJO: string[] = CATEGORIAS_FIJAS_HISTORICAS.map((c) => c.texto)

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
  /** Libre, de las que ya se usaron en otra tarjeta, préstamo, gasto fijo o
      meta — ver `categoriasUsadas`. No hay catálogo que mantener: lo cierra
      el uso. */
  categoria?: string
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
  /** Ver el comentario en `Tarjeta.categoria`. */
  categoria?: string
}

export type Fijo = {
  id: string
  nombre: string
  /** Ver el comentario en `Tarjeta.categoria` — es la misma bolsa libre,
      compartida con tarjetas, préstamos y metas. Antes era un catálogo
      cerrado propio (`CATEGORIAS_FIJAS_HISTORICAS`); por eso un JSON viejo
      se migra al leerlo, ver `leerDatos`. */
  categoria?: string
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
  /** Ver el comentario en `Tarjeta.categoria`. */
  categoria?: string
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
  // '' y "   " no son una categoría: son el campo vacío. Guardar la una o la
  // otra haría que `categoriasUsadas` ofreciera una sugerencia en blanco.
  const categoria = (v: unknown): string | undefined => {
    const t = typeof v === 'string' ? v.trim() : ''
    return t || undefined
  }
  // Un gasto fijo de antes de que la categoría fuera libre trae la CLAVE
  // ('renta'), no el texto — se traduce una sola vez, aquí, para que de ahí
  // en adelante sea exactamente la misma bolsa que tarjetas y préstamos.
  const categoriaFijo = (v: unknown): string | undefined => {
    const t = categoria(v)
    if (!t) return undefined
    return CATEGORIAS_FIJAS_HISTORICAS.find((c) => c.valor === t)?.texto ?? t
  }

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
    tarjetas: lista<Tarjeta>(d.tarjetas).map((t) => ({
      id: texto(t.id) || nuevoId(),
      nombre: texto(t.nombre, 'Tarjeta'),
      limite: num(t.limite),
      saldo: num(t.saldo),
      tasaAnual: num(t.tasaAnual),
      diaCorte: Math.min(31, Math.max(1, num(t.diaCorte, 1))),
      diasParaPagar: num(t.diasParaPagar, 20),
      pagoMensual: num(t.pagoMensual),
      categoria: categoria(t.categoria),
    })),
    prestamos: lista<Prestamo>(d.prestamos).map((p2) => ({
      id: texto(p2.id) || nuevoId(),
      nombre: texto(p2.nombre, 'Préstamo'),
      saldo: num(p2.saldo),
      tasaAnual: num(p2.tasaAnual),
      pagoMensual: num(p2.pagoMensual),
      diaPago: Math.min(31, Math.max(1, num(p2.diaPago, 1))),
      plazos: leerPlazos(p2.plazos),
      categoria: categoria(p2.categoria),
    })),
    fijos: lista<Fijo>(d.fijos).map((f) => ({
      id: texto(f.id) || nuevoId(),
      nombre: texto(f.nombre, 'Gasto'),
      categoria: categoriaFijo(f.categoria),
      monto: num(f.monto),
      frecuencia: (['mensual', 'quincenal', 'bimestral', 'anual'] as const)
        .includes(f.frecuencia as FrecuenciaGasto) ? (f.frecuencia as FrecuenciaGasto) : 'mensual',
      diaPago: Math.min(31, Math.max(1, num(f.diaPago, 1))),
      mesBase: f.mesBase === undefined ? undefined : Math.min(12, Math.max(1, num(f.mesBase, 1))),
      partidoPorCobro: f.partidoPorCobro === true ? true : undefined,
    })),
    metas: lista<Meta>(d.metas).map((m) => ({
      id: texto(m.id) || nuevoId(),
      nombre: texto(m.nombre, 'Meta'),
      objetivo: num(m.objetivo),
      ahorrado: num(m.ahorrado),
      aportacion: num(m.aportacion),
      diaPago: Math.min(31, Math.max(1, num(m.diaPago, 1))),
      categoria: categoria(m.categoria),
      partidoPorCobro: m.partidoPorCobro === true ? true : undefined,
    })),
  }
}

/** Las categorías que ya se usaron en una tarjeta, un préstamo, un gasto fijo
    o una meta, sin repetir — la lista «dinámica»: crece con lo que el
    usuario escribe, no con un catálogo que alguien tuvo que adivinar de
    antemano. Las cuatro comparten la misma bolsa a propósito: así la renta
    que le transfieres a tu mamá y la tarjeta que le debes, o el coche que
    pagas y el que estás ahorrando para enganchar, pueden llevar la misma
    etiqueta («Mamá», «Auto») y leerse como una sola cosa aunque vivan en
    listas distintas. */
export function categoriasUsadas(datos: Datos): string[] {
  const vistas = new Set<string>()
  for (const c of [
    ...datos.tarjetas.map((t) => t.categoria),
    ...datos.prestamos.map((p) => p.categoria),
    ...datos.fijos.map((f) => f.categoria),
    ...datos.metas.map((m) => m.categoria),
  ]) {
    if (c) vistas.add(c)
  }
  return [...vistas].sort((a, b) => a.localeCompare(b, 'es'))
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
