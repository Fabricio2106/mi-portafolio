// features/security/services/security.api.ts
import apiClient from '@api/client/axios.client'
import { API } from '@api/endpoints'
import type { ApiResponse, SecurityPolicy, SecurityPolicyInput } from '@interfaces/api.types'

export const securityApi = {
  getPolicies: async () => {
    const { data } = await apiClient.get<ApiResponse<SecurityPolicy>>(API.security.policies)
    return data.data
  },
  updatePolicies: async (body: SecurityPolicyInput) => {
    const { data } = await apiClient.put<ApiResponse<SecurityPolicy>>(API.security.policies, body)
    return data.data
  },
}
