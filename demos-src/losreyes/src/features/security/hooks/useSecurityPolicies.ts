// features/security/hooks/useSecurityPolicies.ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { securityApi } from '@features/security/services/security.api'

const KEY = ['security', 'policies'] as const

export function useSecurityPolicies() {
  return useQuery({ queryKey: KEY, queryFn: securityApi.getPolicies })
}

export function useUpdateSecurityPolicies() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: securityApi.updatePolicies,
    onSuccess: (policy) => {
      qc.setQueryData(KEY, policy)
      toast.success('Políticas guardadas. Ya se están aplicando')
    },
    onError: (e: { response?: { data?: { message?: string; errors?: string[] } } }) =>
      toast.error(e?.response?.data?.errors?.[0] ?? e?.response?.data?.message ?? 'No se pudieron guardar las políticas'),
  })
}
