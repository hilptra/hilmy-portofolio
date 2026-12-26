import { ProAbout } from "@/components/professional/sections/pro-about";
import { ProActivities } from "@/components/professional/sections/pro-activities";
import { ProCertifications } from "@/components/professional/sections/pro-certifications";
import { ProContact } from "@/components/professional/sections/pro-contact";
import { ProHero } from "@/components/professional/sections/pro-hero";
import { ProProjects } from "@/components/professional/sections/pro-projects";
import { ProSkills } from "@/components/professional/sections/pro-skills";
import { ProTimeline } from "@/components/professional/sections/pro-timeline";

export default function ProfessionalPage() {
  return (
    <>
      <ProHero />
      <ProAbout />
      <ProProjects />
      <ProSkills />
      <ProTimeline />
      <ProActivities />
      <ProCertifications />
      <ProContact />
    </>
  );
}
