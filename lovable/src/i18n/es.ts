export const es = {
  // Common
  common: {
    save: "Guardar",
    cancel: "Cancelar",
    delete: "Eliminar",
    edit: "Editar",
    add: "Añadir",
    search: "Buscar",
    filter: "Filtrar",
    actions: "Acciones",
    loading: "Cargando...",
    noData: "No hay datos",
    confirm: "Confirmar",
    back: "Volver",
    next: "Siguiente",
    previous: "Anterior",
    close: "Cerrar",
  },

  // Candidates
  candidates: {
    title: "Gestión de Candidatos",
    addCandidate: "Añadir Candidato",
    editCandidate: "Modificar Candidato",
    deleteCandidate: "Eliminar Candidato",
    candidateList: "Listado de Candidatos",
    candidateDetails: "Detalles del Candidato",
    
    // Fields
    name: "Nombre",
    surname: "Apellidos",
    email: "Email",
    phone: "Teléfono",
    status: "Estado",
    state: "Ciudad",
    source: "Fuente",
    cv: "Currículum Vitae",
    
    // Tooltips
    nameTooltip: "Nombre del candidato",
    surnameTooltip: "Apellidos del candidato",
    emailTooltip: "Correo electrónico del candidato. Debe ser único en el sistema",
    phoneTooltip: "Número de teléfono de contacto (opcional)",
    statusTooltip: "Estado actual del candidato en el proceso de selección",
    stateTooltip: "Ciudad o provincia de residencia del candidato",
    sourceTooltip: "Canal o medio por el cual se encontró al candidato",
    cvTooltip: "Archivo del currículum vitae (PDF o DOCX, máximo 5MB)",
    
    // Messages
    candidateAdded: "Candidato añadido correctamente",
    candidateUpdated: "Candidato actualizado correctamente",
    candidateDeleted: "Candidato eliminado correctamente",
    candidateExists: "Ya existe un candidato con este email",
    candidateDeletedReactivate: "Este candidato fue eliminado previamente. ¿Desea reactivarlo?",
    confirmDelete: "¿Está seguro de que desea eliminar este candidato?",
    typeDeleteToConfirm: "Escriba 'eliminar' para confirmar",
    invalidCV: "El archivo debe ser PDF o DOCX y no superar los 5MB",
  },

  // Work Experience
  workExperience: {
    title: "Experiencia Laboral",
    add: "Añadir Experiencia",
    noExperience: "Sin Experiencia",
    company: "Empresa",
    position: "Puesto",
    startDate: "Fecha de Inicio",
    endDate: "Fecha de Fin",
    currentJob: "Trabajo Actual",
    
    companyTooltip: "Nombre de la empresa donde trabajó",
    positionTooltip: "Cargo o puesto desempeñado",
    startDateTooltip: "Fecha de inicio del empleo",
    endDateTooltip: "Fecha de finalización. Marque 'Trabajo Actual' si sigue empleado",
  },

  // Knowledge
  knowledge: {
    title: "Formación Académica",
    add: "Añadir Formación",
    noKnowledge: "Sin Enseñanza",
    school: "Centro Educativo",
    degree: "Título/Grado",
    startDate: "Fecha de Inicio",
    endDate: "Fecha de Fin",
    currentStudies: "Estudiando Actualmente",
    
    schoolTooltip: "Universidad, colegio o centro educativo",
    degreeTooltip: "Carrera, máster o curso realizado",
    startDateTooltip: "Fecha de inicio de los estudios",
    endDateTooltip: "Fecha de finalización. Marque 'Estudiando Actualmente' si continúa",
  },

  // Skills
  skills: {
    title: "Habilidades",
    add: "Añadir Habilidad",
    noSkills: "Sin Habilidades",
    skill: "Habilidad",
    level: "Nivel",
    
    skillTooltip: "Habilidad técnica o competencia (ej: JavaScript, Liderazgo)",
    levelTooltip: "Nivel de dominio de la habilidad (1-5)",
    
    levels: {
      1: "Básico",
      2: "Elemental",
      3: "Intermedio",
      4: "Avanzado",
      5: "Experto",
    },
  },

  // Achievements
  achievements: {
    title: "Logros",
    add: "Añadir Logro",
    noAchievements: "Sin Logros",
    company: "Empresa",
    date: "Fecha",
    achievement: "Descripción del Logro",
    
    companyTooltip: "Empresa donde se consiguió el logro (opcional)",
    dateTooltip: "Fecha en la que se consiguió el logro",
    achievementTooltip: "Descripción detallada del logro conseguido",
  },

  // Validation Messages
  validation: {
    required: "Este campo es obligatorio",
    email: "Email inválido",
    maxLength: "Máximo {{max}} caracteres",
    minLength: "Mínimo {{min}} caracteres",
    dateInvalid: "Fecha inválida",
    endDateBeforeStart: "La fecha de fin debe ser posterior a la fecha de inicio",
    skillLevel: "El nivel debe estar entre 1 y 5",
    fileSize: "El archivo no debe superar {{max}}MB",
    fileType: "Tipo de archivo no válido",
  },

  // Status values
  statusValues: {
    activeSearch: "Búsqueda Activa",
    working: "Trabajando",
  },
};

export type TranslationKey = keyof typeof es;
