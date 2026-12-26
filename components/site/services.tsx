import { Heading } from "./heading"
import { MoreLink } from "./more-link"
import { ServiceStage } from "./service-stage"
import { servicePath } from "@/lib/service-pages"
import { services } from "@/lib/services-data"

export function Services() {
  return (
    <ServiceStage
      items={services.map(({ id, title, short }) => ({ id, title, short, href: servicePath(id) }))}
      heading={
        <Heading title="Everything we build, done" accent="properly.">
          Websites, web and mobile apps, custom software, AI solutions and automation, built in Dar es Salaam for clients
          in Tanzania and around the world.
        </Heading>
      }
    >
      <MoreLink href="/services">All about our services</MoreLink>
    </ServiceStage>
  )
}
