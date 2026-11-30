import type { App } from 'vue'
import { Container, Header, Aside, Main, Footer, Row, Col } from './Grid'

export { Container, Header, Aside, Main, Footer, Row, Col }

export function install(app: App) {
  installGridInternal(app)
}

function installGridInternal(app: App) {
  app.component(Container.name!, Container)
  app.component(Header.name!, Header)
  app.component(Aside.name!, Aside)
  app.component(Main.name!, Main)
  app.component(Footer.name!, Footer)
  app.component(Row.name!, Row)
  app.component(Col.name!, Col)
}

export default { install: installGridInternal }
