import { About } from "@/components/about/about";
import { Contact } from "@/components/contact/contact";
import { Expertise } from "@/components/expertise/expertise";
import { Footer } from "@/components/footer/footer";
import { Hero } from "@/components/hero/hero";
import { Journey } from "@/components/journey/journey";
import { SelectedWorks } from "@/components/selected-works/selected-works";

export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Expertise />
      <SelectedWorks />
      <Journey />
      <Contact />
      <Footer />
    </>
  );
}
