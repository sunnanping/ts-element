import type { App } from 'vue'
import { Typography, Text, Title, Paragraph, TypographyLink, installTypography } from './Typography'

export { Typography, Text, Title, Paragraph, TypographyLink, installTypography }
export type {
  TypographyProps,
  TextProps,
  TitleProps,
  ParagraphProps,
  TypographyLinkProps,
  TypographyType,
  TypographySize,
  TitleLevel,
  TextTag,
} from './Typography'

export function install(app: App) {
  installTypography(app)
}

export default { install }
