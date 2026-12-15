import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Dashboard from "./dashboard";

function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0c0e12] text-gray-400">
      Loading Atlas...
    </div>
  );
}

async function PublicDashboard() {
  await connection();

  const supabase = await createClient();

  // Fetch domains and subdomains
  const [domainsResult, subdomainsResult, nodesResult, relationshipsResult] = await Promise.all([
    supabase
      .from("domains")
      .select("id, name, slug, description, sort_order")
      .order("sort_order"),

    supabase
      .from("subdomains")
      .select("id, domain_id, name, slug, description, sort_order")
      .order("sort_order"),

    supabase
      .from("knowledge_nodes")
      .select(`
        id,
        subdomain_id,
        name,
        slug,
        node_type,
        definition,
        capabilities,
        practical_examples,
        when_to_choose,
        lifecycle_status,
        review_status,
        publication_status,
        official_docs_summary
      `)
      .order("name"),

    supabase
      .from("node_relationships")
      .select("source_node_id, target_node_id, relationship_type"),
  ]);

  if (
    domainsResult.error ||
    subdomainsResult.error ||
    nodesResult.error ||
    relationshipsResult.error
  ) {
    console.error(
      "Atlas data loading error:",
      domainsResult.error ||
        subdomainsResult.error ||
        nodesResult.error ||
        relationshipsResult.error
    );

    throw new Error("Unable to load Atlas data from Supabase.");
  }

  const subdomainDomain = new Map(
    subdomainsResult.data.map((item) => [item.id, item.domain_id])
  );
  const nodeDomain = new Map(
    nodesResult.data.map((item) => [item.id, subdomainDomain.get(item.subdomain_id)])
  );
  const connectionCounts = new Map<string, number>();

  for (const relationship of relationshipsResult.data) {
    const sourceDomain = nodeDomain.get(relationship.source_node_id);
    const targetDomain = nodeDomain.get(relationship.target_node_id);
    if (!sourceDomain || !targetDomain || sourceDomain === targetDomain) continue;
    const [first, second] = [sourceDomain, targetDomain].sort();
    const key = `${first}::${second}`;
    connectionCounts.set(key, (connectionCounts.get(key) ?? 0) + 1);
  }

  const domainConnections = Array.from(connectionCounts.entries()).map(([key, count]) => {
    const [source, target] = key.split("::");
    return { source, target, count };
  });

  return (
    <Dashboard
      domains={domainsResult.data}
      subdomains={subdomainsResult.data}
      knowledgeNodes={nodesResult.data}
      domainConnections={domainConnections}
      totalRelationshipCount={relationshipsResult.data.length}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<Loading />}>
      <PublicDashboard />
    </Suspense>
  );
}