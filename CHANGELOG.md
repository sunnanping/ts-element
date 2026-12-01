# Changelog

All notable changes to ts-element will be documented here.

## Unreleased

### Added
- 81/81 Element Plus components (100% coverage)
- 6 self-built utility modules (position/date/validator/color/lodash/virtual/env)
- VitePress docs site with EN + ZH bilingual support
- Playwright E2E tests (15 cases)
- Vitest unit tests (46 components / 300+ cases)
- 8 i18n languages (zh-cn/en/ja/ko/fr/de/es/ru)
- SSR rendering guards (26 components)
- Theme presets (5 built-in: element/ant/vuetify/tailwind/naive)
- unplugin-vue-components resolver
- GlobalComponents TypeScript declarations
- GitHub Actions CI + Release workflows

### Performance
- Bundle size: 73 KB gzip (vs Element Plus ~800 KB = 11× smaller)
- Zero runtime dependencies (except Vue 3)

## [0.1.0] - 2026-12-01

### Initial Release
- 75+ components
- Self-built utils (no @floating-ui/dayjs/async-validator/lodash)
- CSS variables theming + dark mode
