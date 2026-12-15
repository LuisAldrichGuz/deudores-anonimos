import { useMemo, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import PaymentsRounded from '@mui/icons-material/PaymentsRounded'
import { useNavigate } from 'react-router-dom'

import { useAlmacen } from '../../shared/almacen/Almacen'
import { resumenDeDeuda } from '../../shared/finanzas/amortizacion'
import { diasEntre } from '../../shared/finanzas/fechas'
import { pesos, porcentaje } from '../../shared/formato/moneda'
import { ACENTO } from '../../app/tema'
import { AroDeProgreso } from '../../shared/ui/AroDeProgreso'
import { CasillaDato } from '../../shared/ui/CasillaDato'
import { Medidor } from '../../shared/ui/Medidor'
import { RuedaDeCategorias } from '../../shared/ui/RuedaDeCategorias'
import { Vacio } from '../../shared/ui/Vacio'
import { FilaDeDeuda } from './FilaDeDeuda'
import { SelectorDePeriodo } from './SelectorDePeriodo'
import { TITULO_DE, useVentana } from './useVentana'

/** Cómo se nombra la ventana actual en una frase — «esta quincena», «este
    año»… — para el total destacado de una tarjeta filtrada. */
const ESTA: Record<'semana' | 'quincena' | 'mes' | 'año', string> = {
  semana: 'esta semana', quincena: 'esta quincena', mes: 'este mes', año: 'este año',
}

export default function PantallaResumen() {
  const { datos } = useAlmacen()
  const navegar = useNavigate()
  const v = useVentana(datos)
  const deuda = useMemo(() => resumenDeDeuda(datos, v.corte), [datos, v.corte])
  const [filtro, setFiltro] = useState<string | null>(null)

  const sinNada = !datos.prestamos.length && !datos.tarjetas.length
    && !datos.fijos.length && !datos.metas.length

  if (sinNada) {
    return (
      <Vacio Icono={PaymentsRounded} titulo="Todavía no hay nada que sumar"
        accion="Agregar lo que pagas" alPulsar={() => navegar('/pagos')} />
    )
  }

  const dias = Math.max(1, diasEntre(v.ventana.inicio, v.ventana.fin) + 1)
  // Tarjeta y préstamo se comparan aparte de fijos: así se ve de un vistazo
  // cuánto de lo comprometido es tarjeta (revolvente, sube y baja) y cuánto
  // es préstamo a plazo (el coche, ya sabes cuándo se acaba).
  const COLOR_DE: Record<'fijo' | 'tarjeta' | 'prestamo', string> = {
    fijo: ACENTO.gastado, tarjeta: ACENTO.alerta, prestamo: 'secondary.main',
  }
  // Con tres cajas en vez de dos ya no cabe «Gastos fijos» sin cortarse: aquí
  // el nombre va corto, el largo se queda para cuando el grupo tiene toda la
  // tarjeta para él solo (más abajo).
  const CORTO_DE: Record<'fijo' | 'tarjeta' | 'prestamo', string> = {
    fijo: 'Fijos', tarjeta: 'Tarjetas', prestamo: 'Préstamos',
  }
  // Filtrado por tarjeta: las mismas filas de siempre, pero sólo las de la
  // tarjeta elegida — «¿cuándo le toca a Mamá esta quincena?» sin tener que
  // repasar las cuatro listas a ojo buscando su etiqueta.
  const gruposVista = filtro
    ? v.grupos
      .map((g) => {
        const filas = g.filas.filter((f) => f.tarjetaId === filtro)
        return { ...g, filas, subtotal: filas.reduce((s, f) => s + f.monto, 0) }
      })
      .filter((g) => g.filas.length > 0)
    : v.grupos

  const comparables = (['fijo', 'tarjeta', 'prestamo'] as const)
    .map((grupo) => ({ grupo, subtotal: gruposVista.find((g) => g.grupo === grupo)?.subtotal ?? 0 }))
    .filter((c) => c.subtotal > 0)

  return (
    <Stack spacing={1.75}>
      <Box className="sube"><SelectorDePeriodo unidad={v.unidad} ventana={v.ventana} alCambiar={v.mover} /></Box>

      {/* El medidor: cuánto de lo que entra ya no es tuyo. UNA sola rueda —
          nunca un aro de % y, aparte, un pastel por categoría: es la MISMA
          rueda, con el 100% puesto en tu ingreso, repartida en rebanadas. Lo
          que no se categorizó se ve solo, como el tramo sin pintar. */}
      <Card className="sube" style={{ animationDelay: '.08s' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2 }}>
            <Box>
              <Typography variant="overline" color="text.disabled" sx={{ display: 'block' }}>Comprometido</Typography>
              <Typography className="cifras" sx={{ fontWeight: 700, fontSize: '1.6875rem' }}>{pesos(v.total)}</Typography>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="overline" color="text.disabled" sx={{ display: 'block' }}>
                {v.libre < 0 ? 'Te faltan' : 'Te queda libre'}
              </Typography>
              <Typography
                className="cifras"
                sx={{ fontWeight: 700, fontSize: '1.6875rem', color: v.libre < 0 ? 'error.main' : 'primary.main' }}
              >
                {pesos(Math.abs(v.libre))}
              </Typography>
              {v.libre >= 0 && v.ingreso > 0 && (
                <Typography variant="caption" color="text.secondary" className="cifras">
                  {pesos(v.libre / dias)} al día · {dias} días
                </Typography>
              )}
            </Box>
          </Stack>

          <Divider sx={{ my: 2.5 }} />

          {v.porCategoria.length > 0 ? (
            <RuedaDeCategorias
              partes={v.porCategoria} base={v.ingreso}
              centro={`${Math.round(v.porcentajeGastado)}%`} etiquetaCentro="GASTADO"
            />
          ) : (
            <Stack direction="row" sx={{ justifyContent: 'center' }}>
              <AroDeProgreso
                porcentaje={v.porcentajeGastado}
                etiqueta="GASTADO"
                color={v.libre < 0 ? ACENTO.alerta : ACENTO.gastado}
              />
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* El filtro: «¿cuándo le toca a Mamá esta quincena?» sin repasar las
          cuatro listas buscando su etiqueta. */}
      {datos.tarjetas.length > 0 && (
        <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }} className="sube" style={{ animationDelay: '.11s' }}>
          <Chip
            label="Todas" size="small" onClick={() => setFiltro(null)}
            color={filtro === null ? 'primary' : undefined}
            variant={filtro === null ? 'filled' : 'outlined'}
          />
          {datos.tarjetas.map((t) => (
            <Chip
              key={t.id} label={t.nombre} size="small" onClick={() => setFiltro(t.id)}
              color={filtro === t.id ? 'primary' : undefined}
              variant={filtro === t.id ? 'filled' : 'outlined'}
            />
          ))}
        </Stack>
      )}

      {/* El número exacto que vas a transferir o repartir — nunca a ojo
          sumando las cajas de abajo. Pagas y Ahorras van SEPARADOS, no
          sumados: son dos preguntas distintas, y sumarlas sería la misma
          confusión de siempre entre lo que debes y lo que apartas. Los dos
          se enseñan siempre que hay filtro, aunque alguno sea $0 — para que
          quede claro que no se te escapó nada, no para adivinar cuál de los
          dos faltaba. */}
      {filtro && (
        <Card className="sube" style={{ animationDelay: '.12s' }} sx={{ borderColor: 'primary.main' }}>
          <CardContent>
            <Typography variant="overline" color="text.disabled" sx={{ display: 'block', mb: 1.25 }}>
              {datos.tarjetas.find((t) => t.id === filtro)?.nombre} {ESTA[v.unidad]}
            </Typography>
            <Stack direction="row" sx={{ gap: 2 }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">Pagas</Typography>
                <Typography className="cifras" noWrap sx={{ fontWeight: 700, fontSize: '1.375rem', color: 'primary.main' }}>
                  {pesos(gruposVista.filter((g) => g.grupo !== 'ahorro').reduce((s, g) => s + g.subtotal, 0))}
                </Typography>
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary">Ahorras</Typography>
                <Typography className="cifras" noWrap sx={{ fontWeight: 700, fontSize: '1.375rem', color: ACENTO.libre }}>
                  {pesos(gruposVista.find((g) => g.grupo === 'ahorro')?.subtotal ?? 0)}
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Fijos, tarjetas y préstamos: tres cosas distintas cuando toca apretar.
          En caja angosta (tres en fila) no cabe un rótulo y una cifra codo a
          codo sin cortarse — por eso aquí no es un `Medidor`, es la misma
          casilla apilada que usa Estadísticas. */}
      {comparables.length > 0 && (
        <Stack direction="row" spacing={1.25} className="sube" style={{ animationDelay: '.14s' }}
          sx={{ '& > *': { flex: 1, minWidth: 0 } }}>
          {comparables.map((c, i) => (
            <CasillaDato key={c.grupo}
              titulo={CORTO_DE[c.grupo]} valor={pesos(c.subtotal)}
              barra={v.total > 0 ? (c.subtotal / v.total) * 100 : 0}
              color={COLOR_DE[c.grupo]} retraso={0.5 + i * .08}
            />
          ))}
        </Stack>
      )}

      {deuda.original > 0 && (
        <Card className="sube" style={{ animationDelay: '.2s' }}>
          <CardContent>
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline', mb: 1.25 }}>
              <Typography variant="overline" color="text.disabled">Tu deuda</Typography>
              <Typography variant="body2" className="cifras" color="text.secondary">
                {porcentaje((deuda.pagada / deuda.original) * 100)} pagado
              </Typography>
            </Stack>
            <Medidor
              izquierda={`${pesos(deuda.pagada)} pagado`}
              derecha={`${pesos(deuda.total)} falta`}
              porcentaje={(deuda.pagada / deuda.original) * 100}
              retraso={0.66}
            />
          </CardContent>
        </Card>
      )}

      {gruposVista.length === 0 && (
        <Card className="sube" style={{ animationDelay: '.26s' }}>
          <CardContent><Typography color="text.secondary">Nada que pagar.</Typography></CardContent>
        </Card>
      )}

      {gruposVista.map((g, i) => (
        <Card key={g.grupo} className="sube" style={{ animationDelay: `${0.26 + i * 0.06}s` }}>
          <CardContent>
            <Stack direction="row" sx={{ justifyContent: 'space-between', mb: !filtro && g.porCategoria.length > 0 ? 1.25 : 2, gap: 2 }}>
              <Typography variant="overline" color="text.disabled">{TITULO_DE[g.grupo]}</Typography>
              <Typography variant="overline" className="cifras" sx={{ fontWeight: 700 }}>{pesos(g.subtotal)}</Typography>
            </Stack>

            {/* Cuánto de este grupo es de cada categoría, en ESTA ventana —
                sin esto, «cuánto es de mi coche esta quincena» había que
                sumarlo a ojo entre las filas de abajo. Filtrado ya a una
                tarjeta, esto sería la misma etiqueta repetida. */}
            {!filtro && g.porCategoria.length > 0 && (
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap', mb: 2 }}>
                {g.porCategoria.map((c) => (
                  <Chip key={c.categoria} size="small" variant="outlined"
                    label={`${c.categoria} · ${pesos(c.monto)}`} />
                ))}
              </Stack>
            )}

            <Stack divider={<Divider />} spacing={2.5}>
              {g.filas.map((c) => (
                <FilaDeDeuda key={c.id} nombre={c.nombre} monto={c.monto}
                  prestamo={c.prestamo} categoria={filtro ? undefined : c.categoria} fecha={c.fecha} corte={v.corte} />
              ))}
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}
