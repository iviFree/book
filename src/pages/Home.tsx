import Intro from '../components/Intro'
import Hero from '../components/Hero'
import Marquee from '../components/Marquee'
import Now from '../components/Now'
import Work from '../components/Work'
import MoreWork from '../components/MoreWork'
import Approach from '../components/Approach'
import Experience from '../components/Experience'
import Contact from '../components/Contact'

export default function Home() {
  return (
    <>
      <Intro />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Marquee />
        <Now />
        <Work />
        <MoreWork />
        <Approach />
        <Experience />
      </main>
      <Contact />
    </>
  )
}
