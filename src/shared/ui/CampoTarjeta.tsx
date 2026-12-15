import { useState } from 'react'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'

import type { Tarjeta } from '../almacen/datos'
import { nuevoId } from '../almacen/datos'
import { useAlmacen } from '../almacen/Almacen'

const NUEVA = '__nueva__'
const NINGUNA = '__ninguna__'

/** A qué tarjeta pertenece esto: un SELECT de verdad sobre las tarjetas que
    YA EXISTEN en `datos.tarjetas` — no una categoría de texto aparte. «+
    Nueva tarjeta…» crea una tarjeta de verdad (aunque sea de las que solo
    agrupan, sin saldo ni corte — ver `esSoloEtiqueta`) y la liga al momento;
    la próxima vez que se abra este campo en CUALQUIER tarjeta, préstamo,
    gasto fijo o meta, ya está en la lista. */
export function CampoTarjeta({ valor, tarjetas, alCambiar }: {
  /** El `id` de la tarjeta, o `undefined` si no pertenece a ninguna. */
  valor: string | undefined
  tarjetas: Tarjeta[]
  alCambiar: (tarjetaId: string | undefined) => void
}) {
  const { cambiar } = useAlmacen()
  const [creando, setCreando] = useState(false)
  const [nombreNuevo, setNombreNuevo] = useState('')

  const crear = () => {
    const nombre = nombreNuevo.trim()
    if (!nombre) { setCreando(false); return }
    const id = nuevoId()
    cambiar((d) => ({
      ...d,
      tarjetas: [...d.tarjetas, {
        id, nombre, limite: 0, saldo: 0, tasaAnual: 0, diaCorte: 1, diasParaPagar: 0, pagoMensual: 0,
      }],
    }))
    alCambiar(id)
    setCreando(false)
    setNombreNuevo('')
  }

  if (creando) {
    return (
      <TextField
        label="Nombre de la tarjeta" autoFocus value={nombreNuevo}
        onChange={(e) => setNombreNuevo(e.target.value)}
        onBlur={crear}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); crear() } }}
      />
    )
  }

  return (
    <TextField
      select label="Tarjeta" value={valor ?? NINGUNA}
      onChange={(e) => {
        if (e.target.value === NUEVA) { setCreando(true); return }
        alCambiar(e.target.value === NINGUNA ? undefined : e.target.value)
      }}
    >
      <MenuItem value={NINGUNA}>Ninguna</MenuItem>
      {tarjetas.map((t) => <MenuItem key={t.id} value={t.id}>{t.nombre}</MenuItem>)}
      <MenuItem value={NUEVA}>+ Nueva tarjeta…</MenuItem>
    </TextField>
  )
}
