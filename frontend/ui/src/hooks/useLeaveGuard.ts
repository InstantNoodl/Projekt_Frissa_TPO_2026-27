import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"

/**
 * While `active`, asks before the player leaves the page:
 *  - clicking a link to another page of the app (e.g. the logo) -> our own
 *    confirm dialog: show it while `target` is set, then call leave() or stay()
 *  - closing or reloading the tab -> the browser's own "Leave site?" prompt
 *    (browsers do not allow custom text or a custom dialog there)
 * Browser Back button is not covered (BrowserRouter cannot block it).
 */
export function useLeaveGuard(active: boolean) {
  const navigate = useNavigate()
  const [target, setTarget] = useState<string | null>(null)

  useEffect(() => {
    if (!active) return

    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element).closest?.("a")
      if (!link || link.target === "_blank") return

      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return

      // capture phase: runs before React Router's own link handling
      e.preventDefault()
      e.stopPropagation()
      setTarget(url.pathname + url.search + url.hash)
    }

    window.addEventListener("beforeunload", onBeforeUnload)
    document.addEventListener("click", onClick, true)
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload)
      document.removeEventListener("click", onClick, true)
    }
  }, [active])

  return {
    target,
    stay: () => setTarget(null),
    leave: () => {
      const to = target
      setTarget(null)
      if (to) navigate(to)
    },
  }
}
