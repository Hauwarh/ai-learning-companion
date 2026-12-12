import type { ComponentType, SVGProps } from 'react'
import { BrainIcon, FlaskIcon, TableIcon, TerminalIcon } from './icons'

export interface ModuleAccent {
  wash: string
  bar: string
  Icon: ComponentType<SVGProps<SVGSVGElement>>
}

const accents: Record<string, ModuleAccent> = {
  programming: { wash: '#FFF3C4', bar: '#F5CE3E', Icon: TerminalIcon },
  mathematics: { wash: '#FDE0EA', bar: '#F28CB0', Icon: FlaskIcon },
  'data-analysis': { wash: '#DDF3DF', bar: '#79D089', Icon: TableIcon },
  'classical-ml': { wash: '#D6F0FB', bar: '#6EBFEE', Icon: BrainIcon },
}

const fallback: ModuleAccent = { wash: '#FFF3C4', bar: '#F5CE3E', Icon: TerminalIcon }

export function moduleAccent(id: string): ModuleAccent {
  return accents[id] ?? fallback
}
