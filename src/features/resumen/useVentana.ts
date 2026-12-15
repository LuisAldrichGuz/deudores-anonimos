import { useMemo, useState } from 'react'

import type { Datos } from '../../shared/almacen/datos'
import { esSalida, eventosEnRango } from '../../shared/finanzas/compromisos'
import type { TipoEvento } from '../../shared/finanzas/compromisos'
import { ingresoEnVentana, ventanaDe } from '../../shared/finanzas/ventanas'
import type { Unidad, Ventana } from '../../shared/finanzas/ventanas'

/* Todo lo que la portada necesita saber de la ventana que estás mirando.

   ⚠️ El cursor es `ventana.fin`, y TODO se calcula contra él: los totales, el
   avance de cada deuda y la barra global. Si un número se calculara contra
   `hoy`, la pantalla mezclaría dos momentos distintos y nadie notaría cuál. */

// Tarjeta y préstamo van SEPARADOS a propósito: son deudas distintas (la de
// la tarjeta sube y baja con lo que gastas, la del préstamo —el coche, por
// ejemplo— ya está fija), y antes de esto se enseñaban juntas en un solo
// cajón «Deudas» sin forma de saber cuánto era de cuál.
export type Grupo = 'fijo' | 'tarjeta' | 'prestamo' | 'ahorro'

const GRUPO_DE: Record<TipoEvento, Grupo> = {
  fijo: 'fijo', tarjeta: 'tarjeta', prestamo: 'prestamo', ahorro: 'ahorro', corte: 'tarjeta',
}

export const TITULO_DE: Record<Grupo, string> = {
  fijo: 'Gastos fijos', tarjeta: 'Tarjetas', prestamo: 'Préstamos', ahorro: 'Ahorro',
}

const ORDEN: Grupo[] = ['fijo', 'tarjeta', 'prestamo', 'ahorro']

export function useVentana(datos: Datos) {
  const [unidad, setUnidad] = useState<Unidad>('quincena')
  const [ventana, setVentana] = useState<Ventana>(() => ventanaDe('quincena'))

  const grupos = useMemo(() => {
    const salidas = eventosEnRango(datos, ventana.inicio, ventana.fin).filter(esSalida)
    // Un mismo origen puede caer dos veces en la ventana (un gasto quincenal
    // dentro de un mes): se suman, o saldría repetido. La fecha que se
    // enseña es la PRIMERA de las suyas — «¿cuándo me toca?» quiere un día,
    // no un rango.
    const suma = new Map<string, { nombre: string; monto: number; grupo: Grupo; fecha: Date }>()
    for (const e of salidas) {
      const previo = suma.get(e.origenId)
      if (previo) { previo.monto += e.monto; if (e.fecha < previo.fecha) previo.fecha = e.fecha }
      else suma.set(e.origenId, { nombre: e.nombre, monto: e.monto, grupo: GRUPO_DE[e.tipo], fecha: e.fecha })
    }
    // La tarjeta a la que pertenece viaja con el concepto para que la
    // portada pueda enseñar su nombre junto al monto, y para poder FILTRAR
    // por ella — buscada por id porque el evento no la trae. Una tarjeta no
    // pertenece a otra tarjeta, así que un evento tipo 'tarjeta' (el pago de
    // la tarjeta misma) nunca tiene una propia.
    const conceptos = [...suma].map(([id, v]) => {
      const prestamo = datos.prestamos.find((p) => p.id === id)
      const fijo = datos.fijos.find((f) => f.id === id)
      const meta = datos.metas.find((m) => m.id === id)
      const tarjetaId = prestamo?.tarjetaId ?? fijo?.tarjetaId ?? meta?.tarjetaId
      const categoria = tarjetaId ? datos.tarjetas.find((t) => t.id === tarjetaId)?.nombre : undefined
      return { id, ...v, prestamo, tarjetaId, categoria }
    })
    return ORDEN
      .map((grupo) => {
        const filas = conceptos.filter((c) => c.grupo === grupo).sort((a, b) => b.monto - a.monto)
        // Cuánto de este grupo es de cada categoría en ESTA ventana — sin
        // esto, «cuánto es de mi coche esta quincena» había que sumarlo a
        // ojo entre las filas. Lo sin categoría no entra: no es un bucket,
        // es lo que todavía no se etiquetó.
        const porCategoria = new Map<string, number>()
        for (const f of filas) {
          if (f.categoria) porCategoria.set(f.categoria, (porCategoria.get(f.categoria) ?? 0) + f.monto)
        }
        return {
          grupo, filas, subtotal: filas.reduce((s, f) => s + f.monto, 0),
          porCategoria: [...porCategoria].map(([categoria, monto]) => ({ categoria, monto }))
            .sort((a, b) => b.monto - a.monto),
        }
      })
      .filter((g) => g.filas.length > 0)
  }, [datos, ventana])

  const total = grupos.reduce((s, g) => s + g.subtotal, 0)
  const ingreso = ingresoEnVentana(datos.perfil, ventana)

  // El pastel de la portada: TODO lo comprometido de esta ventana (fijo +
  // tarjeta + préstamo), por categoría, SIN el ahorro — mezclarlo ahí sería
  // la misma confusión de siempre entre lo que debes y lo que apartas.
  const porCategoria = useMemo(() => {
    const mapa = new Map<string, number>()
    for (const g of grupos) {
      if (g.grupo === 'ahorro') continue
      for (const c of g.porCategoria) mapa.set(c.categoria, (mapa.get(c.categoria) ?? 0) + c.monto)
    }
    return [...mapa].map(([categoria, monto]) => ({ categoria, monto })).sort((a, b) => b.monto - a.monto)
  }, [grupos])

  return {
    unidad, ventana, grupos, total, ingreso, porCategoria,
    corte: ventana.fin,
    libre: ingreso - total,
    porcentajeGastado: ingreso > 0 ? (total / ingreso) * 100 : 0,
    mover: (u: Unidad, v: Ventana) => { setUnidad(u); setVentana(v) },
  }
}
