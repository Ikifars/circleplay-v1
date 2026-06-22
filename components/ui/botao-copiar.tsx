'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Check, Copy } from 'lucide-react'

interface BotaoCopiarProps {
  texto: string
}

export function BotaoCopiar({ texto }: BotaoCopiarProps) {
  const [copiado, setCopiado] = useState(false)

  const lidarComCopia = async () => {
    if (!texto) return
    try {
      await navigator.clipboard.writeText(texto)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000) // Reseta o ícone após 2 segundos
    } catch (err) {
      console.error('Falha ao copiar código:', err)
    }
  }

  return (
    <Button variant="outline" onClick={lidarComCopia} className="min-w-[100px]">
      {copiado ? (
        <>
          <Check className="mr-2 h-4 w-4 text-green-500" />
          Copiado!
        </>
      ) : (
        <>
          <Copy className="mr-2 h-4 w-4" />
          Copiar
        </>
      )}
    </Button>
  )
}