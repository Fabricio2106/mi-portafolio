// features/reports/services/reports.api.ts
import apiClient from '@api/client/axios.client'
import { API } from '@api/endpoints'
import { downloadBlob } from '@lib/utils'
import type { ApiResponse, DailySalesReport, TopProductRow, LowStockRow, ValuedInventoryReport } from '@interfaces/api.types'

// Pide un archivo al backend y lo descarga con el nombre indicado
async function downloadFile(url: string, filename: string, params?: object) {
  const response = await apiClient.get(url, { params, responseType: 'blob' })
  downloadBlob(new Blob([response.data]), filename)
}

const today = () => new Date().toISOString().slice(0, 10)

export const reportsApi = {
  getDailySales: async (params: { from: string; to: string }) => {
    const { data } = await apiClient.get<ApiResponse<DailySalesReport>>(API.reports.dailySales, { params })
    return data.data
  },
  getTopProducts: async (params: { from: string; to: string; limit?: number }) => {
    const { data } = await apiClient.get<ApiResponse<TopProductRow[]>>(API.reports.topProducts, { params })
    return data.data
  },
  getLowStock: async () => {
    const { data } = await apiClient.get<ApiResponse<LowStockRow[]>>(API.reports.lowStock)
    return data.data
  },
  downloadDailySalesExcel: (params: { from: string; to: string }) =>
    downloadFile(API.reports.dailySalesExcel, `reporte-ventas-${params.from}-${params.to}.xlsx`, params),
  downloadDailySalesPdf: (params: { from: string; to: string }) =>
    downloadFile(API.reports.dailySalesPdf, `reporte-ventas-${params.from}-${params.to}.pdf`, params),
  downloadTopProducts: ({ format, ...params }: { format: 'excel' | 'pdf'; from: string; to: string; limit?: number }) =>
    downloadFile(
      format === 'excel' ? API.reports.topProductsExcel : API.reports.topProductsPdf,
      `mas-vendidos-${params.from}-${params.to}.${format === 'excel' ? 'xlsx' : 'pdf'}`,
      params),
  getValuedInventory: async (params: { from: string; to: string }) => {
    const { data } = await apiClient.get<ApiResponse<ValuedInventoryReport>>(API.reports.valuedInventory, { params })
    return data.data
  },
  downloadValuedInventory: async ({ format, ...params }: { format: 'excel' | 'pdf'; from: string; to: string }) => {
    const response = await apiClient.get(
      format === 'excel' ? API.reports.valuedInventoryExcel : API.reports.valuedInventoryPdf,
      { params, responseType: 'blob' })
    downloadBlob(new Blob([response.data]), `inventario-valorizado-${params.from}-a-${params.to}.${format === 'excel' ? 'xlsx' : 'pdf'}`)
  },
  downloadLowStockExcel: () => downloadFile(API.reports.lowStockExcel, `stock-bajo-${today()}.xlsx`),
  downloadLowStockPdf: () => downloadFile(API.reports.lowStockPdf, `stock-bajo-${today()}.pdf`),
}
