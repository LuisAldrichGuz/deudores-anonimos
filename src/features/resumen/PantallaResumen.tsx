import { useMemo } from 'react'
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

export default function PantallaResumen() {
  const { datos } = useAlmacen()
  const navegar = useNavigate()
  const v = useVentana(datos)
  const deuda = useMemo(() => resumenDeDeuda(datos, v.corte), [datos, v.corte])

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
  const comparables = (['fijo', 'tarjeta', 'prestamo'] as const)
    .map((grupo) => ({ grupo, subtotal: v.grupos.find((g) => g.grupo === grupo)?.subtotal ?? 0 }))
    .filter((c) => c.subtotal > 0)

  return (
    <Stack spacing={1.75}>
      <Box className="sube"><SelectorDePeriodo unidad={v.unidad} ventana={v.ventana} alCambiar={v.mover} /></Box>

      {/* El medidor: cuánto de lo que entra ya no es tuyo. */}
      <Card className="sube" style={{ animationDelay: '.08s' }}>
        <CardContent sx={{ p: 2.5 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, mb: v.porCategoria.length > 0 ? 2.5 : 0 }}>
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

          {/* El diagrama de pastel de verdad: una rebanada por categoría, no
              un aro de un solo tono — para eso ya está el % de arriba. */}
          {v.porCategoria.length > 0 ? (
            <>
              <Divider sx={{ mb: 2.5 }} />
              <RuedaDeCategorias partes={v.porCategoria} />
            </>
          ) : (
            <Stack direction="row" sx={{ justifyContent: 'center', pt: 1 }}>
              <AroDeProgreso
                porcentaje={v.porcentajeGastado}
                etiqueta="GASTADO"
                color={v.libre < 0 ? ACENTO.alerta : ACENTO.gastado}
              />
            </Stack>
          )}
        </CardContent>
      </Card>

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

      {v.grupos.length === 0 && (
        <Card className="sube" style={{ animationDelay: '.26s' }}>
          <CardContent><Typography color="text.secondary">Nada que pagar.</Typography></CardContent>
        </Card>
      )}

      {v.grupos.map((g, i) => (
        <Card key={g.grupo} className="sube" style={{ animationDelay: `${0.26 + i * 0.06}s` }}>
          <CardContent>
            <Stack direction="row" sx={{ justifyContent: 'space-between', mb: g.porCategoria.length > 0 ? 1.25 : 2, gap: 2 }}>
              <Typography variant="overline" color="text.disabled">{TITULO_DE[g.grupo]}</Typography>
              <Typography variant="overline" className="cifras" sx={{ fontWeight: 700 }}>{pesos(g.subtotal)}</Typography>
            </Stack>

            {/* Cuánto de este grupo es de cada categoría, en ESTA ventana —
                sin esto, «cuánto es de mi coche esta quincena» había que
                sumarlo a ojo entre las filas de abajo. */}
            {g.porCategoria.length > 0 && (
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
                  prestamo={c.prestamo} categoria={c.categoria} corte={v.corte} />
              ))}
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  )
}
