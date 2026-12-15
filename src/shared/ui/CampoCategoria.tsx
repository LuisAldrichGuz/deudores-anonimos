import { useState } from 'react'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

const NUEVA = '__nueva__'
const SIN_CATEGORIA = '__ninguna__'

/** La clasificación de una tarjeta, un préstamo, un gasto fijo o una meta:
    un SELECT de verdad — no un campo de texto —, con las categorías que ya
    se usaron en cualquiera de los cuatro como opciones. Para una que no
    existe todavía, «+ Nueva categoría…» abre un campo de texto una sola
    vez; en cuanto se guarda, la próxima vez ya sale en la lista — la arma
    `categoriasUsadas`, no un catálogo que alguien tenga que mantener. */
export function CampoCategoria({ valor, sugerencias, alCambiar }: {
  valor: string | undefined
  sugerencias: string[]
  alCambiar: (v: string | undefined) => void
}) {
  const [creando, setCreando] = useState(false)

  if (creando) {
    return (
      <TextField
        label="Nombre de la categoría" autoFocus value={valor ?? ''}
        onChange={(e) => alCambiar(e.target.value || undefined)}
        onBlur={() => { if (!valor) setCreando(false) }}
      />
    )
  }

  return (
    <TextField
      select label="Categoría" value={valor ?? SIN_CATEGORIA}
      onChange={(e) => {
        if (e.target.value === NUEVA) { setCreando(true); alCambiar(undefined); return }
        alCambiar(e.target.value === SIN_CATEGORIA ? undefined : e.target.value)
      }}
    >
      <MenuItem value={SIN_CATEGORIA}>Sin categoría</MenuItem>
      {sugerencias.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
      <MenuItem value={NUEVA}>+ Nueva categoría…</MenuItem>
    </TextField>
  )
}
