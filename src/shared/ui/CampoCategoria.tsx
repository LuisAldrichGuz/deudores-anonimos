import { useState } from 'react'
import Autocomplete from '@mui/material/Autocomplete'
import TextField from '@mui/material/TextField'

/** La clasificación libre de una tarjeta, un préstamo o una meta: escribes
    la que quieras («Auto», «Boda») y la próxima vez que abras el campo en
    CUALQUIERA de los tres ya está en la lista — es la bolsa que arma
    `categoriasUsadas`. No hay catálogo que mantener: lo cierra el uso.

    ⚠️ El texto que se teclea vive en un estado PROPIO (`texto`), no en
    `valor` directamente: avisar hacia arriba en cada tecla metería un
    `value` nuevo en cada reproceso, y MUI cierra el desplegable en cuanto
    el `value` controlado cambia solo — se probó y el menú de sugerencias
    nunca llegaba a abrir. Se avisa al elegir una opción o al salir del
    campo, que es cuando el texto ya es definitivo. */
export function CampoCategoria({ valor, sugerencias, alCambiar }: {
  valor: string | undefined
  sugerencias: string[]
  alCambiar: (v: string | undefined) => void
}) {
  const [texto, setTexto] = useState(valor ?? '')
  const confirmar = (t: string) => alCambiar(t.trim() || undefined)

  return (
    <Autocomplete
      freeSolo
      options={sugerencias}
      inputValue={texto}
      onInputChange={(_, nuevoTexto) => setTexto(nuevoTexto)}
      onChange={(_, nuevo) => confirmar(nuevo ?? '')}
      onBlur={() => confirmar(texto)}
      renderInput={(params) => <TextField {...params} label="Categoría (opcional)" />}
    />
  )
}
