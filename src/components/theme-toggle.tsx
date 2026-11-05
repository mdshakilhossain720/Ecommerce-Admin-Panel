import { useEffect, useState } from 'react'
import { IconMoon, IconSun } from '@tabler/icons-react'
import { useTheme } from '@/context/theme-context'
import { Switch } from '@/components/ui/switch'

function useIsDark() {
  const { theme } = useTheme()
  const [systemDark, setSystemDark] = useState(
    () => window.matchMedia('(prefers-color-scheme: dark)').matches
  )
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return theme === 'dark' || (theme === 'system' && systemDark)
}

/** Sun ◯— Moon switch, as in the reference navbar. */
export function ThemeToggle() {
  const { setTheme } = useTheme()
  const isDark = useIsDark()

  useEffect(() => {
    const meta = document.querySelector("meta[name='theme-color']")
    meta?.setAttribute('content', isDark ? '#16151c' : '#fbfbfd')
  }, [isDark])

  return (
    <label className='text-muted-foreground flex items-center gap-2'>
      <IconSun
        className={isDark ? 'size-4' : 'text-foreground size-4'}
        aria-hidden
      />
      <Switch
        checked={isDark}
        onCheckedChange={(v) => setTheme(v ? 'dark' : 'light')}
        aria-label='Toggle dark mode'
      />
      <IconMoon
        className={isDark ? 'text-foreground size-4' : 'size-4'}
        aria-hidden
      />
    </label>
  )
}
