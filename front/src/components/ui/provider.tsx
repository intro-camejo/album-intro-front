import { ReactNode } from 'react'
import { ChakraProvider } from '@chakra-ui/react'
import ColorModeProvider from './color-mode.tsx'
import system from '../../theme'

type ProviderProps = {
  children: ReactNode;
};

function Provider({ children }: ProviderProps) {
  return (
    <ChakraProvider value={system}>
      <ColorModeProvider>
        {children}
      </ColorModeProvider>
    </ChakraProvider>
  )
}

export default Provider 