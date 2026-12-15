import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import { TONOS_CATEGORIA } from '../../app/tema'
import { pesos } from '../formato/moneda'

/** El diagrama de pastel de verdad: una rebanada por categoría, cada una de
    su color, no un aro de un solo tono con un porcentaje encima. Son varios
    trazos del MISMO círculo, cada uno con su tramo — la misma idea que
    `AroDeProgreso` pero repetida una vez por rebanada, con un offset que
    arranca donde terminó la anterior. */
export function RuedaDeCategorias({
  partes, tamano = 148, grosor = 18, totalEnCentro = true,
}: {
  partes: { categoria: string; monto: number }[]
  tamano?: number
  grosor?: number
  /** El peso total en el centro del círculo. Se apaga cuando ya hay ese
      mismo número escrito arriba, en la misma tarjeta — repetirlo ahí sería
      el mismo dato dos veces. */
  totalEnCentro?: boolean
}) {
  const total = partes.reduce((s, p) => s + p.monto, 0)
  const radio = (tamano - grosor) / 2
  const vuelta = 2 * Math.PI * radio

  let recorrido = 0
  const rebanadas = partes.map((p, i) => {
    const largo = total > 0 ? (p.monto / total) * vuelta : 0
    const inicio = recorrido
    recorrido += largo
    return { ...p, largo, inicio, color: TONOS_CATEGORIA[i % TONOS_CATEGORIA.length] }
  })

  return (
    <Stack spacing={2} sx={{ alignItems: 'center' }}>
      <Box component="svg" width={tamano} height={tamano} viewBox={`0 0 ${tamano} ${tamano}`}
        sx={{ flexShrink: 0, display: 'block' }} role="img" aria-label={`Reparto por categoría, ${pesos(total)} en total`}>
        <Box component="circle" cx={tamano / 2} cy={tamano / 2} r={radio} fill="none" strokeWidth={grosor}
          sx={(t) => ({ stroke: t.palette.action.disabledBackground })} />
        {rebanadas.map((r) => (
          <circle
            key={r.categoria}
            cx={tamano / 2} cy={tamano / 2} r={radio}
            fill="none" stroke={r.color} strokeWidth={grosor}
            strokeDasharray={`${r.largo} ${vuelta - r.largo}`}
            strokeDashoffset={-r.inicio}
            transform={`rotate(-90 ${tamano / 2} ${tamano / 2})`}
          />
        ))}
        {totalEnCentro && (
          <Box component="text" x={tamano / 2} y={tamano / 2 + 6} textAnchor="middle"
            sx={(t) => ({ fill: t.palette.text.primary, fontFamily: '"JetBrains Mono Variable", monospace', fontWeight: 700 })}
            fontSize={tamano * 0.14}>
            {pesos(total)}
          </Box>
        )}
      </Box>

      <Stack spacing={1} sx={{ width: '100%' }}>
        {rebanadas.map((r) => (
          <Stack key={r.categoria} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <Box sx={{ width: 10, height: 10, borderRadius: .5, flexShrink: 0, bgcolor: r.color }} />
            <Typography variant="body2" noWrap sx={{ flex: 1, minWidth: 0 }}>{r.categoria}</Typography>
            <Typography variant="body2" className="cifras" color="text.secondary">{pesos(r.monto)}</Typography>
            <Typography variant="caption" className="cifras" color="text.disabled" sx={{ width: 36, textAlign: 'right' }}>
              {total > 0 ? Math.round((r.monto / total) * 100) : 0}%
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  )
}
