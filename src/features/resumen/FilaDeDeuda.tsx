import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import type { Prestamo } from '../../shared/almacen/datos'
import { textoFechaCorta } from '../../shared/finanzas/fechas'
import { avanceDe, importeDePago } from '../../shared/finanzas/plazos'
import { RejillaDePagos } from '../../shared/ui/RejillaDePagos'
import { pesos } from '../../shared/formato/moneda'

/** Un concepto de la ventana que estás viendo: lo que cae, y —si es una deuda
    a plazos— en qué punto va. Es la ÚNICA vez que una deuda aparece en la
    pantalla: la lista y las barras son lo mismo, no dos secciones. */
export function FilaDeDeuda({
  nombre, monto, prestamo, categoria, fecha, corte,
}: {
  nombre: string
  monto: number
  prestamo?: Prestamo
  /** El nombre de la tarjeta a la que pertenece, si tiene. Se enseña aquí
      para que dos deudas de la misma tarjeta («Auto») se lean como una sola
      cosa aunque caigan en grupos distintos (una es tarjeta, la otra
      préstamo). */
  categoria?: string
  /** El día en que CAE esto dentro de la ventana — la pregunta de siempre,
      «¿cuándo le toca?», que antes había que adivinar nada más por estar
      parado en «1-15 dic». */
  fecha: Date
  /** Fecha a la que se mira: el final de la ventana seleccionada. */
  corte: Date
}) {
  const avance = prestamo?.plazos ? avanceDe(prestamo.plazos, corte) : null

  return (
    <Stack spacing={avance ? 1 : 0}>
      <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, alignItems: 'baseline' }}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline', minWidth: 0 }}>
          <Typography variant="caption" color="text.disabled" className="cifras" sx={{ flexShrink: 0 }}>
            {textoFechaCorta(fecha)}
          </Typography>
          <Typography noWrap sx={{ fontWeight: 500 }}>{nombre}</Typography>
          {categoria && <Chip size="small" label={categoria} sx={{ height: 20, fontSize: '.6875rem' }} />}
        </Stack>
        <Typography className="cifras" sx={{ fontWeight: 500, flexShrink: 0 }}>{pesos(monto)}</Typography>
      </Stack>

      {avance && prestamo?.plazos && (
        <>
          <RejillaDePagos pagos={avance.pagos} importe={importeDePago(prestamo.plazos)} />
          <Typography variant="caption" color="text.secondary" className="cifras">
            {avance.transcurridos} de {prestamo.plazos.pagos} · faltan {pesos(avance.falta)} de {pesos(prestamo.plazos.total)}
          </Typography>
        </>
      )}
    </Stack>
  )
}
