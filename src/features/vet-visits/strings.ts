export const vetVisitStrings = {
  add: 'Registrar visita',
  newTitle: 'Nueva visita',
  editTitle: 'Editar visita',
  empty: {
    title: 'Aún no hay visitas registradas',
    body: 'Guarda las consultas al veterinario con su diagnóstico y tratamiento.',
  },
  fields: {
    visited_on: 'Fecha de la visita',
    reason: 'Motivo',
    clinic: 'Clínica (opcional)',
    vet_name: 'Veterinario (opcional)',
    diagnosis: 'Diagnóstico (opcional)',
    treatment: 'Tratamiento (opcional)',
    next_visit_on: 'Próxima visita (opcional)',
  },
  labels: {
    diagnosis: 'Diagnóstico',
    treatment: 'Tratamiento',
    clinic: 'Clínica',
    vet: 'Veterinario',
  },
  nextVisit: 'Próxima visita',
  deleteConfirm: (reason: string) => `¿Eliminar la visita "${reason}"?`,
  validation: {
    reasonRequired: 'Escribe el motivo de la visita.',
    reasonMax: 'El motivo es demasiado largo (máximo 200 caracteres).',
    nextBeforeVisit: 'La próxima visita no puede ser anterior a esta.',
  },
}
