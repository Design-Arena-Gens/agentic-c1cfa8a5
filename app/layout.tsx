import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Agente de Jurisprudência',
  description: 'Pesquisa de jurisprudência em tribunais brasileiros',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
