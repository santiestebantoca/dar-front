import axios from 'axios'
import {
  NetworkError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ValidationError,
  ServerError,
  ApiError
} from './errors'
import mitt from 'mitt'
import { shallowRef } from 'vue'
import { finalizarPeticion, iniciarPeticion } from '@/composables/useActividadRed'

// Importar los mensajes externalizados
import { ERROR_MESSAGES } from '@/constants/errorMessages'

type ErrorType = 'network' | 'server' | 'client' | 'unknown'

interface ErrorEvent {
  message: string
  type: ErrorType
}

interface UnauthorizedEvent {
  next?: string
}

type ClientEvents = {
  error: ErrorEvent
  unauthorized: UnauthorizedEvent
}

export const events = mitt<ClientEvents>()

const notify = (type: ErrorType, message: string) => events.emit('error', { message, type })

const LOGIN_PATH = '/auth/login'

const esRutaLogin = (url?: string) => {
  const path = url?.split('?')[0] ?? ''
  return path.endsWith(LOGIN_PATH)
}

export const initAxiosInterceptors = () => {
  // No inyectamos el router aquí: solo registramos el interceptor.
}

export const api = axios.create({
  withCredentials: true,
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 120000,
  headers: {
    'X-Requested-With': 'XMLHttpRequest'
  },
  paramsSerializer: {
    indexes: null
  }
})

export const lastServerAccess = shallowRef(new Date())
const touchLastServerAccess = () => lastServerAccess.value = new Date()

// Cada petición que sale se contabiliza para que los indicadores globales
// (por ejemplo, la barra de progreso superior) sepan cuándo hay trabajo en
// curso, sin que las vistas tengan que coordinarse entre sí.
api.interceptors.request.use(
  config => {
    iniciarPeticion()
    return config
  },
  error => Promise.reject(error)
)

api.interceptors.response.use(
  response => {
    finalizarPeticion()
    touchLastServerAccess()
    return response
  },
  error => {
    finalizarPeticion()
    if (axios.isCancel(error)) throw error
    if (error instanceof ApiError) throw error

    if (!error.response) {
      notify('network', ERROR_MESSAGES.network)
      throw new NetworkError('Sin conexión o servidor inaccesible.', error)
    }

    const { status, data, headers, config } = error.response
    const isHtml = headers['content-type']?.includes('text/html') ||
      (typeof data === 'string' && data.trim().startsWith('<'))

    let message = config?.url ? `Error en ${config.url}` : 'Error del servidor'
    if (!isHtml && data?.message) message = data.message
    else if (isHtml) message = ERROR_MESSAGES.htmlResponse

    switch (status) {
      case 401: {
        const esLogin = esRutaLogin(config?.url)
        const esIntentoLogin = esLogin && config?.method?.toLowerCase() === 'post'

        // El login fallido se muestra inline en el formulario, no como toast global.
        // El chequeo de sesión (GET /auth/login) tampoco necesita toast.
        if (!esLogin) notify('client', ERROR_MESSAGES.unauthorized)

        // En el intento de login no se redirige: ya estamos en la pantalla de login.
        if (!esIntentoLogin) events.emit('unauthorized', { next: config?.url })

        throw new AuthenticationError(message, error)
      }

      case 403:
        notify('client', ERROR_MESSAGES.forbidden)
        throw new AuthorizationError(message, error)

      case 404:
        notify('client', ERROR_MESSAGES.notFound)
        throw new NotFoundError(message, error)

      case 422:
        throw new ValidationError(message, data, error)

      case 500:
      case 502:
      case 503:
      case 504:
        notify('server', ERROR_MESSAGES.server)
        throw new ServerError(ERROR_MESSAGES.internalServer, error)

      default:
        if (error.code === 'ECONNABORTED') {
          notify('network', ERROR_MESSAGES.timeout)
        } else if (error.message === 'Network Error') {
          notify('network', ERROR_MESSAGES.connection)
        } else {
          notify('unknown', ERROR_MESSAGES.unknown)
        }
        throw new ApiError(message, status, data, error)
    }
  }
)
