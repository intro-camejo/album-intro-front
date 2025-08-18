import { ReactNode, forwardRef } from 'react'
import { ClientOnly, IconButton, Skeleton, Span } from '@chakra-ui/react'
import { ThemeProvider, useTheme } from 'next-themes'
import { LuMoon, LuSun } from 'react-icons/lu'

type ColorModeProviderProps = {
  children: ReactNode;
};

function ColorModeProvider({ children }: ColorModeProviderProps) {
  return (
    <ThemeProvider attribute='class' disableTransitionOnChange>
      {children}
    </ThemeProvider>
  )
}

export function useColorMode() {
  const { resolvedTheme, setTheme, forcedTheme } = useTheme()
  const colorMode = forcedTheme || resolvedTheme
  const toggleColorMode = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }
  return {
    colorMode: colorMode,
    setColorMode: setTheme,
    toggleColorMode,
  }
}

export function useColorModeValue<T>(light: T, dark: T): T {
  const { colorMode } = useColorMode()
  return colorMode === 'dark' ? dark : light
}

function ColorModeIcon() {
  const { colorMode } = useColorMode()
  return colorMode === 'dark' ? <LuMoon /> : <LuSun />
}

type ColorModeButtonProps = {
  [key: string]: any;
};

const ColorModeButton = forwardRef<HTMLButtonElement, ColorModeButtonProps>(
  function ColorModeButton(props, ref) {
    const { toggleColorMode } = useColorMode()
    return (
      <ClientOnly fallback={<Skeleton boxSize='8' />}>
        <IconButton
          onClick={toggleColorMode}
          variant='ghost'
          aria-label='Toggle color mode'
          size='sm'
          ref={ref}
          {...props}
          css={{
            _icon: {
              width: '5',
              height: '5',
            },
          }}
        >
          <ColorModeIcon />
        </IconButton>
      </ClientOnly>
    )
  },
)

type LightModeProps = {
  [key: string]: any;
};

const LightMode = forwardRef<HTMLSpanElement, LightModeProps>(function LightMode(props, ref) {
  return (
    <Span
      display='contents'
      className='chakra-theme light'
      colorPalette='gray'
      ref={ref}
      {...props}
    />
  )
})

type DarkModeProps = {
  [key: string]: any;
};

const DarkMode = forwardRef<HTMLSpanElement, DarkModeProps>(function DarkMode(props, ref) {
  return (
    <Span
      display='contents'
      className='chakra-theme dark'
      colorPalette='gray'
      ref={ref}
      {...props}
    />
  )
})

export default ColorModeProvider
export { ColorModeButton, LightMode, DarkMode, ColorModeIcon } 