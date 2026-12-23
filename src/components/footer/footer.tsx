import { FooterClient } from "./footer-client";

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return <FooterClient year={<CopyrightYear />} />;
}
