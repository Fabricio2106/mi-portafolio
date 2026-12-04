import { lazy, type ComponentType } from 'react'

const KEY = 'blu_recarga_pagina'

/**
 * Página que se descarga recién cuando se abre.
 * Si la descarga falla (por ejemplo, porque se publicó una versión nueva con la web abierta), recarga una sola vez.
 */
export function lazyPage<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  return lazy(async () => {
    try {
      const page = await load()
      sessionStorage.removeItem(KEY)
      return page
    } catch (error) {
      if (!sessionStorage.getItem(KEY)) {
        sessionStorage.setItem(KEY, '1')
        window.location.reload()
        // La recarga reemplaza la página: se deja en espera para no mostrar un error mientras tanto.
        return new Promise<{ default: ComponentType<P> }>(() => {})
      }
      throw error
    }
  })
}
