import { ProFooterClient } from "./pro-footer-client";

async function CopyrightYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export function ProFooter() {
  return <ProFooterClient year={<CopyrightYear />} />;
}
