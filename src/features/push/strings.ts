export const pushStrings = {
  title: 'Recordatorios en este dispositivo',
  enable: 'Activar recordatorios',
  disable: 'Desactivar',
  active: 'Los recordatorios están activos en este dispositivo.',
  intro: 'Recibe avisos de vacunas, medicamentos y más aunque la app esté cerrada.',
  enabled: 'Recordatorios activados.',
  disabled: 'Recordatorios desactivados en este dispositivo.',
  notConfigured: 'Las notificaciones no están configuradas.',
  unsupported: 'Este navegador no admite notificaciones push.',
  denied: 'Bloqueaste las notificaciones; actívalas en los ajustes del navegador.',
  error: 'No pudimos cambiar los recordatorios. Inténtalo de nuevo.',
  ios: {
    intro: 'En iPhone y iPad los recordatorios solo funcionan con Manada instalada:',
    steps: [
      'Toca Compartir',
      'Elige "Agregar a pantalla de inicio"',
      'Abre Manada desde el ícono y activa los recordatorios',
    ],
  },
} as const
