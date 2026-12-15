import type { Datos, Prestamo } from '../almacen/datos'
import { costoMensual, esSalida, eventosEnRango, totalDe } from './compromisos'
import { diasEnMes, hoy, sumarMeses } from './fechas'
import { avanceDe, fechaDePago, saldoDe } from './plazos'
import { mesesParaLiquidar } from './amortizacion'

/* Las cuentas de la pantalla de estadísticas.

   Viven aquí y no en el componente por la razón de siempre: son funciones
   puras sobre objetos planos, se leen sin desenredarlas de un JSX y se pueden
   probar sin montar un árbol de React. */

/** El último pago de una deuda: la fecha en que deja de existir. */
function fechaFinal(p: Prestamo, ref = hoy()): Date | null {
  if (p.plazos) return fechaDePago(p.plazos, p.plazos.pagos)
  const meses = mesesParaLiquidar(p.saldo, p.tasaAnual, p.pagoMensual)
  return meses === null ? null : sumarMeses(ref, meses)
}

/** El día en que no debes nada. `null` si alguna deuda no se acaba nunca. */
export function fechaDeLibertad(datos: Datos, ref = hoy()): Date | null {
  const vivas = datos.prestamos.filter((p) => saldoDe(p, ref) > 0)
  if (!vivas.length) return null
  let ultima: Date | null = null
  for (const p of vivas) {
    const f = fechaFinal(p, ref)
    if (!f) return null
    if (!ultima || f > ultima) ultima = f
  }
  return ultima
}

/** Lo que cae cada mes de aquí a que te liberes. Es la gráfica que enseña que
    esto se acaba: la barra baja sola conforme las deudas se van cayendo. */
export function proyeccionMensual(datos: Datos, ref = hoy(), topeMeses = 24) {
  const fin = fechaDeLibertad(datos, ref)
  const meses: { fecha: Date; total: number }[] = []
  const limite = fin
    ? Math.min(topeMeses, (fin.getFullYear() - ref.getFullYear()) * 12 + fin.getMonth() - ref.getMonth() + 1)
    : topeMeses

  for (let i = 0; i < Math.max(1, limite); i++) {
    const inicio = new Date(ref.getFullYear(), ref.getMonth() + i, 1)
    const cierre = new Date(inicio.getFullYear(), inicio.getMonth(), diasEnMes(inicio.getFullYear(), inicio.getMonth()))
    meses.push({ fecha: inicio, total: totalDe(eventosEnRango(datos, inicio, cierre).filter(esSalida)) })
  }
  return meses
}

/** En qué está repartida la deuda que falta, por categoría — «Tarjeta de
    mamá», «Auto»…—, de mayor a menor. Van tarjetas y préstamos juntos: la
    categoría ya dice de qué tipo es cada una, así que separarlas de nuevo
    aquí sería la misma pregunta dos veces. Lo sin categoría se agrupa aparte
    en vez de desaparecer: una deuda sin etiquetar sigue siendo deuda. */
export function repartoDeudaPorCategoria(datos: Datos, ref = hoy()) {
  const porCategoria = new Map<string, number>()
  const anota = (categoria: string | undefined, monto: number) => {
    if (monto <= 0) return
    const clave = categoria ?? 'Sin categoría'
    porCategoria.set(clave, (porCategoria.get(clave) ?? 0) + monto)
  }
  for (const p of datos.prestamos) anota(p.categoria, saldoDe(p, ref))
  for (const t of datos.tarjetas) anota(t.categoria, t.saldo)
  return [...porCategoria]
    .map(([categoria, monto]) => ({ categoria, monto }))
    .sort((a, b) => b.monto - a.monto)
}

/** Las que caen primero y cuánto liberan al caer. Es el calendario de buenas
    noticias: la única lista de una app de deudas que da gusto leer. */
export function proximasEnCaer(datos: Datos, ref = hoy()) {
  return datos.prestamos
    .filter((p) => saldoDe(p, ref) > 0)
    .map((p) => ({
      id: p.id,
      nombre: p.nombre,
      fin: fechaFinal(p, ref),
      // Lo que se libera es el abono de CADA vez, no el mensual: si paga por
      // quincena, lo que deja de salir el día 15 es la mitad.
      libera: p.plazos ? p.plazos.total / p.plazos.pagos : p.pagoMensual,
      porPeriodo: p.plazos?.cada ?? 'mes',
    }))
    .filter((d): d is typeof d & { fin: Date } => d.fin !== null)
    .sort((a, b) => a.fin.getTime() - b.fin.getTime())
}

/** En qué se va tu gasto fijo cada mes, por categoría — renta, servicios,
    suscripciones… —, de mayor a menor. Es el mismo trato que
    `repartoDeudaPorCategoria`: sin esto, «suscripciones» vive escondido
    dentro de una lista junto con la renta y nadie nota cuánto suma de
    verdad. */
export function repartoFijoPorCategoria(datos: Datos) {
  const porCategoria = new Map<string, number>()
  for (const f of datos.fijos) {
    const clave = f.categoria ?? 'Sin categoría'
    porCategoria.set(clave, (porCategoria.get(clave) ?? 0) + costoMensual(f))
  }
  return [...porCategoria]
    .map(([categoria, monto]) => ({ categoria, monto }))
    .filter((c) => c.monto > 0)
    .sort((a, b) => b.monto - a.monto)
}

/** Lo que hay de una categoría, separado por lo que ES cada cosa — deuda,
    ahorro, gasto fijo recurrente—, nunca sumado en un solo número: debes
    $300 mil del coche y a la vez llevas $50 mil ahorrados para él, y esas
    dos cifras no se restan ni se mezclan, son dos preguntas distintas. Es
    el filtro «cuánto es de X» que antes había que armar a ojo repasando
    tarjetas, préstamos, fijos y metas uno por uno. */
export function resumenDeCategoria(datos: Datos, categoria: string, ref = hoy()) {
  const de = <T,>(lista: T[], cat: (x: T) => string | undefined) => lista.filter((x) => cat(x) === categoria)

  const debes = de(datos.prestamos, (p) => p.categoria).reduce((s, p) => s + saldoDe(p, ref), 0)
    + de(datos.tarjetas, (t) => t.categoria).reduce((s, t) => s + t.saldo, 0)

  const metas = de(datos.metas, (m) => m.categoria)
  const ahorrado = metas.reduce((s, m) => s + m.ahorrado, 0)
  const objetivoAhorro = metas.reduce((s, m) => s + m.objetivo, 0)

  const fijoMensual = de(datos.fijos, (f) => f.categoria).reduce((s, f) => s + costoMensual(f), 0)

  return { debes, ahorrado, objetivoAhorro, fijoMensual }
}

/** Cuántos pagos llevas hechos y cuántos faltan, en todas las deudas juntas. */
export function pagosHechos(datos: Datos, ref = hoy()) {
  let hechos = 0
  let totales = 0
  for (const p of datos.prestamos) {
    if (!p.plazos) continue
    const a = avanceDe(p.plazos, ref)
    hechos += a.transcurridos
    totales += p.plazos.pagos
  }
  return { hechos, totales, restantes: totales - hechos }
}
