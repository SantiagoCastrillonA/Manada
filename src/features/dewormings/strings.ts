export const dewormingStrings = {
  add: 'Registrar desparasitación',
  newTitle: 'Nueva desparasitación',
  editTitle: 'Editar desparasitación',
  empty: {
    title: 'Aún no hay desparasitaciones registradas',
    body: 'Registra cada aplicación para saber cuándo toca la siguiente.',
  },
  kind: { internal: 'Interna', external: 'Externa', both: 'Interna y externa' },
  fields: {
    kind: 'Tipo',
    product: 'Producto',
    applied_on: 'Fecha de aplicación',
    next_due_on: 'Próxima aplicación (opcional)',
  },
  applied: 'Aplicada',
  deleteConfirm: (product: string) => `¿Eliminar el registro de "${product}"?`,
  validation: {
    productRequired: 'Escribe el producto utilizado.',
    productMax: 'El nombre es demasiado largo (máximo 120 caracteres).',
    dueBeforeApplied: 'La próxima aplicación no puede ser anterior a la actual.',
  },
}
