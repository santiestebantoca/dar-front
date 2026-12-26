import { useQuery } from '@pinia/colada'
import { authApi as api } from '@/api/auth'
import { queryKeys } from '@/lib/query-keys'
import type { UsuarioOpcion } from '@/types/api'
import type { AuthUser } from '@/types/models'
import { computed, ref } from 'vue'

export function useImpersonateQuery() {
  const search = ref('')
  const isFiltered = computed(() => search.value.trim().length >= 2)

  const { data, isPending, isLoading, refetch } = useQuery<UsuarioOpcion[]>({
    key: () => queryKeys.auth.usuarios.lista({ name: search.value.trim() }),
    query: () => api.getImpersonateables({ name: search.value.trim() }).then(res => res.data),
    enabled: () => isFiltered.value,
    staleTime: 0,
  })

  const users = computed<UsuarioOpcion[]>(() => data.value ?? [])

  return {
    users,
    search,
    isFiltered,
    isPending,
    isLoading,
    refetch,
  }
}

/** Comprobación de tipo para el usuario autenticado en componentes TS. */
export const esUsuarioSistema = (user: AuthUser | null | undefined): user is Extract<AuthUser, { username: string }> =>
  Boolean(user && 'username' in user)
