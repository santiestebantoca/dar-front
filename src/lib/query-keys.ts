/**
 * Árbol de claves de consulta para los dominios de DAR.
 *
 * Forma común por recurso:
 *   root -> listas() -> lista(filtros)
 *        -> detalles() -> detalle(id)
 *
 * Las claves de listado normalizan los filtros: omiten valores vacíos y
 * ordenan las claves para que dos objetos equivalentes compartan caché.
 */

type Filtros = Record<string, unknown>

const normalizarValor = (valor: unknown): unknown => {
  if (Array.isArray(valor)) {
    return valor
      .filter(item => item !== undefined && item !== null && item !== '')
      .map(normalizarValor)
  }
  if (valor && typeof valor === 'object') {
    return normalizarFiltros(valor as Filtros)
  }
  return valor
}

/** Devuelve una copia del objeto de filtros sin valores vacíos y con claves ordenadas. */
export const normalizarFiltros = (filtros: object = {}): Filtros => {
  const origen = (filtros ?? {}) as Filtros
  const resultado: Filtros = {}
  Object.keys(origen).sort().forEach((key) => {
    const valor = normalizarValor(origen[key])
    if (valor === undefined || valor === null || valor === '') return
    if (Array.isArray(valor) && valor.length === 0) return
    resultado[key] = valor
  })
  return resultado
}

const filtros = (valor: object) => normalizarFiltros(valor)

export const queryKeys = {
  auth: {
    root: ['auth'],
    user: () => [...queryKeys.auth.root, 'user'],
    usuarios: {
      root: ['auth', 'usuarios'],
      listas: () => [...queryKeys.auth.usuarios.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.auth.usuarios.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.auth.usuarios.root, 'detalle'],
      detalle: (id) => [...queryKeys.auth.usuarios.detalles(), id],
    },
  },
  admin: {
    root: ['admin'],
    authgroup: {
      root: ['admin', 'authgroup'],
      listas: () => [...queryKeys.admin.authgroup.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.admin.authgroup.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.admin.authgroup.root, 'detalle'],
      detalle: (id) => [...queryKeys.admin.authgroup.detalles(), id],
    },
    smsgrupos: {
      root: ['admin', 'smsgrupos'],
      listas: () => [...queryKeys.admin.smsgrupos.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.admin.smsgrupos.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.admin.smsgrupos.root, 'detalle'],
      detalle: (id) => [...queryKeys.admin.smsgrupos.detalles(), id],
    },
    grupos: {
      root: ['admin', 'grupos'],
      listas: () => [...queryKeys.admin.grupos.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.admin.grupos.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.admin.grupos.root, 'detalle'],
      detalle: (id) => [...queryKeys.admin.grupos.detalles(), id],
    },
    areasAdministradas: {
      root: ['admin', 'areas_administradas'],
      listas: () => [...queryKeys.admin.areasAdministradas.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.admin.areasAdministradas.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.admin.areasAdministradas.root, 'detalle'],
      detalle: (id) => [...queryKeys.admin.areasAdministradas.detalles(), id],
    },
    territoriosAdministrados: {
      root: ['admin', 'territorios_administrados'],
      listas: () => [...queryKeys.admin.territoriosAdministrados.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.admin.territoriosAdministrados.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.admin.territoriosAdministrados.root, 'detalle'],
      detalle: (id) => [...queryKeys.admin.territoriosAdministrados.detalles(), id],
    },
  },
  usuarios: {
    root: ['usuarios'],
    listas: () => [...queryKeys.usuarios.root, 'lista'],
    lista: (filtrosLista: object = {}) => [...queryKeys.usuarios.listas(), filtros(filtrosLista)],
    detalles: () => [...queryKeys.usuarios.root, 'detalle'],
    detalle: (id) => [...queryKeys.usuarios.detalles(), id],
  },
  destinatarios: {
    root: ['destinatarios'],
    listas: () => [...queryKeys.destinatarios.root, 'lista'],
    lista: (filtrosLista: object = {}) => [...queryKeys.destinatarios.listas(), filtros(filtrosLista)],
    detalles: () => [...queryKeys.destinatarios.root, 'detalle'],
    detalle: (id) => [...queryKeys.destinatarios.detalles(), id],
  },
  zonas: {
    root: ['zonas'],
    listas: () => [...queryKeys.zonas.root, 'lista'],
    lista: (filtrosLista: object = {}) => [...queryKeys.zonas.listas(), filtros(filtrosLista)],
    detalles: () => [...queryKeys.zonas.root, 'detalle'],
    detalle: (id) => [...queryKeys.zonas.detalles(), id],
  },
  buzon: {
    root: ['buzon'],
    claves: {
      root: ['buzon', 'claves'],
      listas: () => [...queryKeys.buzon.claves.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.buzon.claves.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.buzon.claves.root, 'detalle'],
      detalle: (id) => [...queryKeys.buzon.claves.detalles(), id],
    },
    pendientes: {
      root: ['buzon', 'pendientes'],
      listas: () => [...queryKeys.buzon.pendientes.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.buzon.pendientes.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.buzon.pendientes.root, 'detalle'],
      detalle: (id) => [...queryKeys.buzon.pendientes.detalles(), id],
    },
    asignaciones: {
      root: ['buzon', 'asignaciones'],
      listas: () => [...queryKeys.buzon.asignaciones.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.buzon.asignaciones.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.buzon.asignaciones.root, 'detalle'],
      detalle: (id) => [...queryKeys.buzon.asignaciones.detalles(), id],
    },
    materiales: {
      root: ['buzon', 'materiales'],
      listas: () => [...queryKeys.buzon.materiales.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.buzon.materiales.listas(), filtros(filtrosLista)],
    },
    reportes: {
      root: ['buzon', 'reportes'],
      ra: {
        root: ['buzon', 'reportes', 'ra'],
        listas: () => [...queryKeys.buzon.reportes.ra.root, 'lista'],
        lista: (filtrosLista: object = {}) => [...queryKeys.buzon.reportes.ra.listas(), filtros(filtrosLista)],
        detalles: () => [...queryKeys.buzon.reportes.ra.root, 'detalle'],
        detalle: (id) => [...queryKeys.buzon.reportes.ra.detalles(), id],
      },
      tp: {
        root: ['buzon', 'reportes', 'tp'],
        listas: () => [...queryKeys.buzon.reportes.tp.root, 'lista'],
        lista: (filtrosLista: object = {}) => [...queryKeys.buzon.reportes.tp.listas(), filtros(filtrosLista)],
        detalles: () => [...queryKeys.buzon.reportes.tp.root, 'detalle'],
        detalle: (id) => [...queryKeys.buzon.reportes.tp.detalles(), id],
        opciones: (id) => [...queryKeys.buzon.reportes.tp.detalles(), 'opciones', id],
      },
    },
  },
  despachador: {
    root: ['despachador'],
    areas: {
      root: ['despachador', 'areas'],
      listas: () => [...queryKeys.despachador.areas.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.despachador.areas.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.despachador.areas.root, 'detalle'],
      detalle: (id) => [...queryKeys.despachador.areas.detalles(), id],
    },
    grupos: {
      root: ['despachador', 'grupos'],
      listas: () => [...queryKeys.despachador.grupos.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.despachador.grupos.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.despachador.grupos.root, 'detalle'],
      detalle: (id) => [...queryKeys.despachador.grupos.detalles(), id],
    },
    destinatarios: {
      root: ['despachador', 'destinatarios'],
      listas: () => [...queryKeys.despachador.destinatarios.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.despachador.destinatarios.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.despachador.destinatarios.root, 'detalle'],
      detalle: (id) => [...queryKeys.despachador.destinatarios.detalles(), id],
    },
    historial: {
      root: ['despachador', 'historial'],
      listas: () => [...queryKeys.despachador.historial.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.despachador.historial.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.despachador.historial.root, 'detalle'],
      detalle: (id) => [...queryKeys.despachador.historial.detalles(), id],
    },
  },
  ra: {
    root: ['ra'],
    zonas: {
      root: ['ra', 'zonas'],
      listas: () => [...queryKeys.ra.zonas.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.ra.zonas.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.ra.zonas.root, 'detalle'],
      detalle: (id) => [...queryKeys.ra.zonas.detalles(), id],
    },
    centrales: {
      root: ['ra', 'centrales'],
      listas: () => [...queryKeys.ra.centrales.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.ra.centrales.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.ra.centrales.root, 'detalle'],
      detalle: (id) => [...queryKeys.ra.centrales.detalles(), id],
    },
    asignaciones: {
      root: ['ra', 'asignaciones'],
      listas: () => [...queryKeys.ra.asignaciones.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.ra.asignaciones.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.ra.asignaciones.root, 'detalle'],
      detalle: (id) => [...queryKeys.ra.asignaciones.detalles(), id],
    },
    ordenes: {
      root: ['ra', 'ordenes'],
      listas: () => [...queryKeys.ra.ordenes.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.ra.ordenes.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.ra.ordenes.root, 'detalle'],
      detalle: (id) => [...queryKeys.ra.ordenes.detalles(), id],
    },
    reportes: {
      root: ['ra', 'reportes'],
      listas: () => [...queryKeys.ra.reportes.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.ra.reportes.listas(), filtros(filtrosLista)],
      contador: (filtrosLista: object = {}) => [...queryKeys.ra.reportes.listas(), 'contador', filtros(filtrosLista)],
      detalles: () => [...queryKeys.ra.reportes.root, 'detalle'],
      detalle: (id) => [...queryKeys.ra.reportes.detalles(), id],
    },
    despachados: {
      root: ['ra', 'despachados'],
      listas: () => [...queryKeys.ra.despachados.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.ra.despachados.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.ra.despachados.root, 'detalle'],
      detalle: (id) => [...queryKeys.ra.despachados.detalles(), id],
    },
    despachadosOs: {
      root: ['ra', 'despachados_os'],
      listas: () => [...queryKeys.ra.despachadosOs.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.ra.despachadosOs.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.ra.despachadosOs.root, 'detalle'],
      detalle: (id) => [...queryKeys.ra.despachadosOs.detalles(), id],
    },
  },
  tp: {
    root: ['tp'],
    zonas: {
      root: ['tp', 'zonas'],
      listas: () => [...queryKeys.tp.zonas.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.tp.zonas.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.tp.zonas.root, 'detalle'],
      detalle: (id) => [...queryKeys.tp.zonas.detalles(), id],
    },
    asignaciones: {
      root: ['tp', 'asignaciones'],
      listas: () => [...queryKeys.tp.asignaciones.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.tp.asignaciones.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.tp.asignaciones.root, 'detalle'],
      detalle: (id) => [...queryKeys.tp.asignaciones.detalles(), id],
    },
    reportes: {
      root: ['tp', 'reportes'],
      listas: () => [...queryKeys.tp.reportes.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.tp.reportes.listas(), filtros(filtrosLista)],
      contador: (filtrosLista: object = {}) => [...queryKeys.tp.reportes.listas(), 'contador', filtros(filtrosLista)],
      detalles: () => [...queryKeys.tp.reportes.root, 'detalle'],
      detalle: (id) => [...queryKeys.tp.reportes.detalles(), id],
    },
    despachados: {
      root: ['tp', 'despachados'],
      listas: () => [...queryKeys.tp.despachados.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.tp.despachados.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.tp.despachados.root, 'detalle'],
      detalle: (id) => [...queryKeys.tp.despachados.detalles(), id],
    },
  },
  dashboard: {
    root: ['dashboard'],
    scripts: {
      root: ['dashboard', 'scripts'],
      listas: () => [...queryKeys.dashboard.scripts.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.dashboard.scripts.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.dashboard.scripts.root, 'detalle'],
      detalle: (id) => [...queryKeys.dashboard.scripts.detalles(), id],
    },
    sms: {
      root: ['dashboard', 'sms'],
      listas: () => [...queryKeys.dashboard.sms.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.dashboard.sms.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.dashboard.sms.root, 'detalle'],
      detalle: (id) => [...queryKeys.dashboard.sms.detalles(), id],
    },
    database: {
      root: ['dashboard', 'database'],
      listas: () => [...queryKeys.dashboard.database.root, 'lista'],
      lista: (filtrosLista: object = {}) => [...queryKeys.dashboard.database.listas(), filtros(filtrosLista)],
      detalles: () => [...queryKeys.dashboard.database.root, 'detalle'],
      detalle: (tabla) => [...queryKeys.dashboard.database.detalles(), tabla],
    },
  },
  info: {
    root: ['info'],
    listas: () => [...queryKeys.info.root, 'lista'],
    lista: (filtrosLista: object = {}) => [...queryKeys.info.listas(), filtros(filtrosLista)],
    detalles: () => [...queryKeys.info.root, 'detalle'],
    detalle: (id) => [...queryKeys.info.detalles(), id],
  },
  apk: {
    root: ['apk'],
    listas: () => [...queryKeys.apk.root, 'lista'],
    lista: (filtrosLista: object = {}) => [...queryKeys.apk.listas(), filtros(filtrosLista)],
    detalles: () => [...queryKeys.apk.root, 'detalle'],
    detalle: (id) => [...queryKeys.apk.detalles(), id],
  },
}
