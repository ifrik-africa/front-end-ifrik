// Racine des routes : chaque écran s'ouvre en haut, le retour arrière retrouve sa position
import { Outlet, ScrollRestoration } from 'react-router'

export function Root() {
  return (
    <>
      <Outlet />
      <ScrollRestoration getKey={({ key, pathname }) => (key === 'default' ? pathname : key)} />
    </>
  )
}
