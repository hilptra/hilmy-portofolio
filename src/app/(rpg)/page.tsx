import { About } from "@/components/about/about";
import { Activity } from "@/components/activity/activity";
import { Certification } from "@/components/certification/certification";
import { Contact } from "@/components/contact/contact";
import { Expertise } from "@/components/expertise/expertise";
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
      <Activity />
      <Certification />
      <Contact />
    </>
  );
}
