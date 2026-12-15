export const vaccinationStrings = {
  add: 'Registrar vacuna',
  newTitle: 'Nueva vacuna',
  editTitle: 'Editar vacuna',
  empty: {
    title: 'Aún no hay vacunas registradas',
    body: 'Registra las vacunas para llevar el control y saber cuándo toca la siguiente.',
  },
  fields: {
    vaccine_name: 'Vacuna',
    applied_on: 'Fecha de aplicación',
    next_due_on: 'Próxima dosis (opcional)',
    batch_number: 'Lote (opcional)',
    vet_name: 'Veterinario (opcional)',
    clinic: 'Clínica (opcional)',
  },
  applied: 'Aplicada',
  batch: 'Lote',
  deleteConfirm: (name: string) => `¿Eliminar el registro de la vacuna "${name}"?`,
  validation: {
    nameRequired: 'Escribe el nombre de la vacuna.',
    nameMax: 'El nombre es demasiado largo (máximo 120 caracteres).',
    dueBeforeApplied: 'La próxima dosis no puede ser anterior a la aplicación.',
  },
}
