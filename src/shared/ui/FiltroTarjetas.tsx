import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'

import type { Tarjeta } from '../almacen/datos'

/** El filtro por tarjeta — «Todas», y cada una de las tuyas. Son botones de
    verdad, del mismo tamaño y peso que el selector de periodo (Semana /
    Quincena / Mes), no un Chip chiquito: esto decide qué ves en toda la
    pantalla, se toca seguido y tiene que sentirse igual de importante. */
export function FiltroTarjetas({ tarjetas, filtro, alCambiar }: {
  tarjetas: Tarjeta[]
  filtro: string | null
  alCambiar: (tarjetaId: string | null) => void
}) {
  const opciones: { id: string | null; nombre: string }[] = [
    { id: null, nombre: 'Todas' },
    ...tarjetas.map((t) => ({ id: t.id, nombre: t.nombre })),
  ]

  return (
    <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
      {opciones.map((o) => {
        const activa = filtro === o.id
        return (
          <Box
            key={o.id ?? '__todas__'}
            onClick={() => alCambiar(o.id)}
            role="button" tabIndex={0}
            sx={{
              px: 2.5, py: 1.25, borderRadius: 999, cursor: 'pointer',
              fontSize: '.9375rem', fontWeight: activa ? 600 : 400,
              bgcolor: activa ? 'text.primary' : 'transparent',
              color: activa ? 'background.default' : 'text.secondary',
              border: 1, borderColor: activa ? 'transparent' : 'divider',
              transition: 'background-color .2s, color .2s',
            }}
          >
            {o.nombre}
          </Box>
        )
      })}
    </Stack>
  )
}
