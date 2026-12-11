import type { Metadata } from "next";
import { policies } from "@/components/sites/mummu/content/policies";
import { PolicyPage } from "@/components/sites/mummu/pages/policy-page";

const policy = policies.privaatsus;

export const metadata: Metadata = { title: `${policy.title} | MUMMU` };

export default function Page() {
  return <PolicyPage policy={policy} />;
}
