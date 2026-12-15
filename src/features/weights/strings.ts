export const weightStrings = {
  add: 'Registrar peso',
  newTitle: 'Nuevo peso',
  editTitle: 'Editar peso',
  empty: {
    title: 'Aún no hay pesos registrados',
    body: 'Registra el peso de vez en vez para ver cómo evoluciona.',
  },
  fields: { weight_kg: 'Peso (kg)', measured_on: 'Fecha de medición' },
  kg: (n: number) => `${n.toLocaleString('es', { maximumFractionDigits: 3 })} kg`,
  chart: {
    loading: 'Cargando gráfica…',
    label: (n: number, first: string, last: string, min: string, max: string) =>
      `Gráfica de peso con ${n} registros, de ${first} a ${last}. Mínimo ${min}, máximo ${max}. Los mismos datos están en la lista de abajo.`,
  },
  deleteConfirm: (when: string) => `¿Eliminar el peso del ${when}?`,
  validation: {
    weightInvalid: 'Escribe un peso mayor a 0 con hasta 3 decimales.',
    weightMax: 'El peso es demasiado alto.',
  },
}
