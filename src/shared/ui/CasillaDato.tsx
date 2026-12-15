import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'

/** Una cifra con su rótulo arriba y, si aplica, una barra fina abajo. A
    diferencia de `Medidor` —rótulo y cifra lado a lado— todo va apilado, así
    que cabe en una caja angosta: tres de éstas en fila no se truncan como le
    pasaría a `Medidor` ahí. */
export function CasillaDato({ titulo, valor, pie, barra, color, retraso = 0.7 }: {
  titulo: string
  valor: string
  pie?: string
  barra?: number
  color?: string
  retraso?: number
}) {
  return (
    <Card>
      <CardContent sx={{ p: 1.75, '&:last-child': { pb: 1.75 } }}>
        <Typography variant="overline" color="text.disabled"
          sx={{ display: 'block', fontSize: '.625rem' }}>
          {titulo}
        </Typography>
        <Typography className="cifras" noWrap
          sx={{ fontSize: '1.25rem', fontWeight: 700, color: color ?? 'text.primary', my: .5 }}>
          {valor}
        </Typography>
        {barra !== undefined && (
          <Box sx={{ height: 3, borderRadius: 999, bgcolor: 'action.disabledBackground', overflow: 'hidden', mb: .75 }}>
            <Box className="crece" style={{ animationDelay: `${retraso}s` }}
              sx={{ height: '100%', width: `${Math.min(100, Math.max(0, barra))}%`, bgcolor: color ?? 'text.primary' }} />
          </Box>
        )}
        {pie && <Typography variant="caption" color="text.disabled" sx={{ display: 'block' }}>{pie}</Typography>}
      </CardContent>
    </Card>
  )
}
