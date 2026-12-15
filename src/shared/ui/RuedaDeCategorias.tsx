import Box from '@mui/material/Box'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import { TONOS_CATEGORIA } from '../../app/tema'
import { pesos } from '../formato/moneda'

/** El diagrama de pastel de verdad: una rebanada por categoría, cada una de
    su color, no un aro de un solo tono con un porcentaje encima. Son varios
    trazos del MISMO círculo, cada uno con su tramo — la misma idea que
    `AroDeProgreso` pero repetida una vez por rebanada, con un offset que
    arranca donde terminó la anterior.

    ⚠️ Es UNA rueda, no una rueda más un aro aparte: cuando hace falta el %
    gastado del sueldo en la misma tarjeta, se le pasa `base` (el ingreso) y
    el centro — nunca se dibujan los dos círculos uno encima del otro. */
export function RuedaDeCategorias({
  partes, base, centro, etiquetaCentro, tamano = 148, grosor = 18, horizontal = false,
}: {
  partes: { categoria: string; monto: number }[]
  /** Contra qué se mide cada rebanada. Por default, la suma de las partes
      (100% = lo categorizado). Pásalo explícito —el ingreso, por ejemplo—
      para que el círculo entero sea tu sueldo y lo que no se categorizó se
      vea como el tramo sin pintar: lo libre. */
  base?: number
  /** Qué va grande en el centro. Por default, el total en pesos de las
      partes. */
  centro?: string
  etiquetaCentro?: string
  tamano?: number
  grosor?: number
  /** La rueda a la izquierda y su leyenda a los lados, en vez de apilada
      abajo — para cuando hay sitio de sobra a lo ancho y apilar sería
      desperdiciarlo. */
  horizontal?: boolean
}) {
  const sumaPartes = partes.reduce((s, p) => s + p.monto, 0)
  const denominador = base ?? sumaPartes
  const radio = (tamano - grosor) / 2
  const vuelta = 2 * Math.PI * radio

  let recorrido = 0
  const rebanadas = partes.map((p, i) => {
    const crudo = denominador > 0 ? (p.monto / denominador) * vuelta : 0
    // Si lo comprometido pasa del 100% del sueldo, las rebanadas llenan el
    // círculo entero y ahí se quedan — no le dan la vuelta por encima de sí
    // mismas ni se montan unas sobre otras.
    const largo = Math.min(crudo, Math.max(0, vuelta - recorrido))
    const inicio = recorrido
    recorrido += largo
    return { ...p, largo, inicio, color: TONOS_CATEGORIA[i % TONOS_CATEGORIA.length] }
  })

  return (
    <Stack direction={horizontal ? 'row' : 'column'} spacing={horizontal ? 2.5 : 2}
      sx={{ alignItems: 'center' }}>
      <Box component="svg" width={tamano} height={tamano} viewBox={`0 0 ${tamano} ${tamano}`}
        sx={{ flexShrink: 0, display: 'block' }} role="img" aria-label={`Reparto por categoría, ${pesos(sumaPartes)} en total`}>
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
        <Box component="text" x={tamano / 2} y={tamano / 2 + (etiquetaCentro ? 1 : 6)} textAnchor="middle"
          sx={(t) => ({ fill: t.palette.text.primary, fontFamily: '"JetBrains Mono Variable", monospace', fontWeight: 700 })}
          fontSize={tamano * (etiquetaCentro ? 0.21 : 0.14)}>
          {centro ?? pesos(sumaPartes)}
        </Box>
        {etiquetaCentro && (
          <Box component="text" x={tamano / 2} y={tamano / 2 + tamano * 0.15} textAnchor="middle" letterSpacing="1.2"
            sx={(t) => ({ fill: t.palette.text.disabled })} fontSize={tamano * 0.09}>
            {etiquetaCentro}
          </Box>
        )}
      </Box>

      <Stack spacing={1} sx={{ width: horizontal ? undefined : '100%', flex: horizontal ? 1 : undefined, minWidth: 0 }}>
        {rebanadas.map((r) => (
          <Stack key={r.categoria} direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <Box sx={{ width: 10, height: 10, borderRadius: .5, flexShrink: 0, bgcolor: r.color }} />
            <Typography variant="body2" noWrap sx={{ flex: 1, minWidth: 0 }}>{r.categoria}</Typography>
            <Typography variant="body2" className="cifras" color="text.secondary">{pesos(r.monto)}</Typography>
            <Typography variant="caption" className="cifras" color="text.disabled" sx={{ width: 36, textAlign: 'right' }}>
              {denominador > 0 ? Math.round((r.monto / denominador) * 100) : 0}%
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  )
}
