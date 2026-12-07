import { notFound } from "next/navigation";
import VoteForm from "@/components/vote-form";
import { personBySlug } from "@/lib/data";

export default async function VoterPage({params}:{params:Promise<{slug:string}>}) {
  const {slug}=await params;
  const normalized=slug.toLowerCase();
  const person=personBySlug[normalized];
  if(!person) notFound();
  return <VoteForm person={person} slug={normalized}/>;
}
