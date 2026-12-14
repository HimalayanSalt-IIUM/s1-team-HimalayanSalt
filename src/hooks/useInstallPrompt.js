import { useEffect, useState } from 'react'

export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState(null)

  useEffect(() => {
    function handleBeforeInstallPrompt(event) {
      event.preventDefault()
      setPromptEvent(event)
    }

    function handleAppInstalled() {
      setPromptEvent(null)
    }

    window.addEventListener(
      'beforeinstallprompt',
      handleBeforeInstallPrompt,
    )

    window.addEventListener(
      'appinstalled',
      handleAppInstalled,
    )

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt,
      )

      window.removeEventListener(
        'appinstalled',
        handleAppInstalled,
      )
    }
  }, [])

  async function install() {
    if (!promptEvent) return

    try {
      await promptEvent.prompt()
      await promptEvent.userChoice
    } finally {
      setPromptEvent(null)
    }
  }

  return {
    canInstall: Boolean(promptEvent),
    install,
  }
}