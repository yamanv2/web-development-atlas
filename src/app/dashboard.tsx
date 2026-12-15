"use client";

import { useState } from "react";

type Domain = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
};

type Subdomain = {
  id: string;
  domain_id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
};

type DomainConnection = { source: string; target: string; count: number };

type KnowledgeNode = {
  id: string;
  subdomain_id: string;
  name: string;
  slug: string;
  node_type: string;
  definition: string | null;
  capabilities: string[];
  practical_examples: string[];
  when_to_choose: string | null;
  lifecycle_status: string;
  review_status: string;
  publication_status: string;
  official_docs_summary: string | null;
};

type DashboardProps = {
  domains: Domain[];
  subdomains: Subdomain[];
  knowledgeNodes: KnowledgeNode[];
  domainConnections: DomainConnection[];
  totalRelationshipCount: number;
};

export default function Dashboard({
  domains,
  subdomains,
  knowledgeNodes,
  domainConnections,
  totalRelationshipCount,
}: DashboardProps) {
  const [selectedDomain, setSelectedDomain] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedSubdomain, setSelectedSubdomain] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selected = domains[selectedDomain];
  const selectedDomainId = selected?.id;

  const filteredDomains = domains.filter((domain) =>
    domain.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedSubdomains = selected
    ? subdomains.filter((subdomain) => subdomain.domain_id === selected.id)
    : [];

  const selectedSubdomainNodes = selectedSubdomain
  ? knowledgeNodes.filter(
      (node) => node.subdomain_id === selectedSubdomain
    )
  : [];

  const selectedNode = selectedSubdomainNodes.find(
    (node) => node.id === selectedNodeId
  );

  const domainStats = new Map(
    domains.map((domain) => {
      const domainSubdomains = subdomains.filter((item) => item.domain_id === domain.id);
      const subdomainIds = new Set(domainSubdomains.map((item) => item.id));
      const nodeCount = knowledgeNodes.filter((node) => subdomainIds.has(node.subdomain_id)).length;
      return [domain.id, { subdomainCount: domainSubdomains.length, nodeCount }] as const;
    })
  );
  const selectedNodeCount = selected ? domainStats.get(selected.id)?.nodeCount ?? 0 : 0;
  const minSubdomains = Math.min(...Array.from(domainStats.values()).map((item) => item.subdomainCount));
  const maxSubdomains = Math.max(1, ...Array.from(domainStats.values()).map((item) => item.subdomainCount));

  const graphPoints = domains.map((domain, index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / Math.max(domains.length, 1);
    return { id: domain.id, x: 500 + Math.cos(angle) * 365, y: 290 + Math.sin(angle) * 215 };
  });
  const graphPosition = new Map(graphPoints.map((point) => [point.id, point]));
  const maxConnectionCount = Math.max(1, ...domainConnections.map((connection) => connection.count));
  return (
    <main className="atlas">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">A</div>
          <div>
            <h1>Atlas</h1>
            <p>Web Development</p>
          </div>
        </div>

        <div className="sidebar-label">KNOWLEDGE LIBRARY</div>

        <div className="domain-count">
          <span>Learning domains</span>
          <span>{domains.length}</span>
        </div>

        <nav className="domain-list">
          {domains.map((domain, index) => (
            <button
              key={domain.id}
              className={`domain-item ${
                selectedDomain === index ? "active" : ""
              }`}
              onClick={() => { setSelectedDomain(index); setSelectedSubdomain(null); setSelectedNodeId(null); }}
            >
              <span className="domain-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{domain.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          Knowledge Atlas
          <span className="version">v0.1</span>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Atlas</span>
            <span>/</span>
            <strong>Knowledge Library</strong>
          </div>

          <div className="topbar-right">
            <span className="status-badge">Personal Workspace</span>
          </div>
        </header>

        <div className="content-wrapper">
          <section className="welcome-section">
            <div>
              <div className="eyebrow">YOUR KNOWLEDGE SPACE</div>
              <h2>Web Development Atlas</h2>
              <p>
                Explore, understand and connect the concepts behind
                building modern websites.
              </p>
            </div>

            <div className="welcome-mark">A.</div>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">DOMAINS</span>
              <strong>{domains.length}</strong>
              <span className="stat-description">Knowledge categories</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">SUBDOMAINS</span>
              <strong>{subdomains.length}</strong>
              <span className="stat-description">Organized topics</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">KNOWLEDGE NODES</span>
              <strong>{knowledgeNodes.length}</strong>
              <span className="stat-description">Concepts in your library</span>
            </div>

            <div className="stat-card">
              <span className="stat-label">RELATIONSHIPS</span>
              <strong>{totalRelationshipCount}</strong>
              <span className="stat-description">Knowledge relationships</span>
            </div>
          </section>

          <section className="graph-section hidden lg:block">
            <div className="graph-heading">
              <div>
                <div className="eyebrow">THE WEB ECOSYSTEM</div>
                <h3>Explore the knowledge graph</h3>
                <p>18 connected domains. One connected web development journey.</p>
              </div>
              <div className="graph-legend"><span><i className="legend-dot" /> Domain</span><span><i className="legend-line" /> Cross-domain links</span><span>Node size = subdomains</span></div>
            </div>
            <div className="graph-shell">
              <div className="graph-toolbar"><span><i className="live-dot" /> LIVE KNOWLEDGE MAP</span><span>{domains.length} DOMAINS <b>·</b> {domainConnections.length} CROSS-DOMAIN LINKS</span></div>
              <svg className="knowledge-graph" viewBox="0 0 1000 590" role="img" aria-label="Interactive graph of Atlas domains and their relationships">
                <defs>
                  <radialGradient id="atlasGraphCore"><stop offset="0%" stopColor="#c6a77b" stopOpacity=".17"/><stop offset="100%" stopColor="#c6a77b" stopOpacity="0"/></radialGradient>
                  <filter id="atlasNodeGlow"><feGaussianBlur stdDeviation="7" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                </defs>
                <circle cx="500" cy="290" r="180" fill="url(#atlasGraphCore)"/>
                <circle className="graph-orbit" cx="500" cy="290" r="170"/><circle className="graph-orbit graph-orbit-outer" cx="500" cy="290" r="275"/>
                {domainConnections.map((connection) => {
                  const a = graphPosition.get(connection.source); const b = graphPosition.get(connection.target);
                  if (!a || !b) return null;
                  const active = selectedDomainId === connection.source || selectedDomainId === connection.target;
                  return <line key={`${connection.source}-${connection.target}`} className={`graph-edge ${active ? "active" : ""}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={0.7 + connection.count / maxConnectionCount * 1.8} opacity={selectedDomainId ? (active ? .9 : .10) : .22 + connection.count / maxConnectionCount * .34}/>;
                })}
                <g className="graph-center"><circle cx="500" cy="290" r="51"/><text x="500" y="286" textAnchor="middle" className="graph-center-title">ATLAS</text><text x="500" y="304" textAnchor="middle" className="graph-center-subtitle">WEB DEVELOPMENT</text></g>
                {domains.map((domain, index) => {
                  const point = graphPosition.get(domain.id)!; const active = selectedDomain === index;
                  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / Math.max(domains.length, 1);
                  const anchor = Math.cos(angle) > .25 ? "start" : Math.cos(angle) < -.25 ? "end" : "middle";
                  const labelX = point.x + (anchor === "start" ? 31 : anchor === "end" ? -31 : 0);
                  const labelY = point.y + (Math.sin(angle) > .45 ? 38 : Math.sin(angle) < -.45 ? -34 : 4);
                  const label = domain.name.length > 26 ? domain.name.slice(0, 24) + "…" : domain.name;
                  const stats = domainStats.get(domain.id) ?? { subdomainCount: 0, nodeCount: 0 };
                  const scale = maxSubdomains === minSubdomains ? 0.5 : (stats.subdomainCount - minSubdomains) / (maxSubdomains - minSubdomains);
                  const radius = 14 + scale * 10;
                  return <g key={domain.id} className={`graph-node ${active ? "active" : ""}`} role="button" tabIndex={0} aria-label={`Select ${domain.name}`} onClick={() => { setSelectedDomain(index); setSelectedSubdomain(null); setSelectedNodeId(null); }} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelectedDomain(index); setSelectedSubdomain(null); setSelectedNodeId(null); } }}>
                    <title>{`${domain.name} · ${stats.subdomainCount} subdomains · ${stats.nodeCount} knowledge nodes`}</title>
                    {active && <circle className="graph-node-glow" cx={point.x} cy={point.y} r={radius + 12}/>}
                    <circle className="graph-node-ring" cx={point.x} cy={point.y} r={active ? radius + 3 : radius}/><circle className="graph-node-core" cx={point.x} cy={point.y} r={Math.max(7, radius * 0.58)}/>
                    <text className="graph-node-number" x={point.x} y={point.y + 4} textAnchor="middle">{String(index + 1).padStart(2, "0")}</text>
                    <text className="graph-node-label" x={labelX} y={labelY} textAnchor={anchor}>{label}</text>
                  </g>;
                })}
              </svg>
              <div className="graph-selection"><div><span className="selection-kicker">{selected ? "FOCUSED DOMAIN" : "SELECT A DOMAIN"}</span><strong>{selected?.name || "Explore the connected ecosystem"}</strong><p>{selected?.description || "Select any node to explore its subdomains and knowledge notes."}</p></div><span className="graph-selection-hint">Select a node to explore <b>↗</b></span></div>
            </div>
            <p className="graph-footnote">Connections are aggregated from the knowledge relationships already stored in the Atlas.</p>
          </section>

          <section className="library-section">
            <div className="section-heading">
              <div>
                <div className="eyebrow">EXPLORE THE STRUCTURE</div>
                <h3>Knowledge Library</h3>
                <p>Select a domain to explore its topics.</p>
              </div>

              <div className="search-box">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search domains..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="explorer">
              <div className="explorer-sidebar">
                <div className="explorer-title">
                  <span>ALL DOMAINS</span>
                  <span>{filteredDomains.length}</span>
                </div>

                {filteredDomains.map((domain) => {
                  const originalIndex = domains.findIndex(
                    (item) => item.id === domain.id
                  );

                  return (
                    <button
                      key={domain.id}
                      className={`explorer-item ${
                        selectedDomain === originalIndex ? "selected" : ""
                      }`}
                      onClick={() => { setSelectedDomain(originalIndex); setSelectedSubdomain(null); setSelectedNodeId(null); }}
                    >
                      <span>
                        {String(originalIndex + 1).padStart(2, "0")}
                      </span>
                      <span>{domain.name}</span>
                      <span className="arrow">›</span>
                    </button>
                  );
                })}

                {filteredDomains.length === 0 && (
                  <p className="empty-search">No domains found.</p>
                )}
              </div>

              <div className="domain-details">
                {selected ? (
                  <>
                    <div className="detail-topline">
                      <span>
                        DOMAIN {String(selectedDomain + 1).padStart(2, "0")}
                      </span>
                      <span className="detail-tag">LEVEL 01</span>
                    </div>

                    <div className="detail-icon">✳</div>

                    <h3>{selected.name}</h3>

                    <p className="detail-description">
                      {selected.description ||
                        "Explore the subdomains and individual knowledge nodes belonging to this domain."}
                    </p>

                    <div className="detail-divider" />

                    <div className="detail-metrics">
                      <div>
                        <strong>{selectedSubdomains.length}</strong>
                        <span>Subdomains</span>
                      </div>
                      <div>
                        <strong>{selectedNodeCount}</strong>
                        <span>Knowledge nodes</span>
                      </div>
                    </div>

                    <div className="subdomain-section">
                      <div className="subdomain-heading">
                        <span>SUBDOMAINS</span>
                        <span>{selectedSubdomains.length} topics</span>
                      </div>

                      <div className="subdomain-list">
                        {selectedSubdomains.map((subdomain, index) => (
                          <button
                            key={subdomain.id}
                            className={`subdomain-item ${
                              selectedSubdomain === subdomain.id ? "selected" : ""
                            }`}
                            onClick={() => {
                              setSelectedSubdomain(subdomain.id);
                              setSelectedNodeId(null);
                            }}
                          >
                            <span className="subdomain-number">
                              {String(index + 1).padStart(2, "0")}
                            </span>

                            <span className="subdomain-name">{subdomain.name}</span>

                            <span className="arrow">›</span>
                          </button>
                        ))}
                      </div>

                      {selectedSubdomain && (
                        <div className="selected-subdomain">
                          <span>SELECTED SUBDOMAIN</span>

                          <h4>
                            {selectedSubdomains.find(
                              (item) => item.id === selectedSubdomain
                            )?.name}
                          </h4>

                          <p>
                            {selectedSubdomains.find(
                              (item) => item.id === selectedSubdomain
                            )?.description || "Explore the knowledge nodes in this topic."}
                          </p>

                          <div className="node-section">
                            <div className="node-heading">
                              <span>KNOWLEDGE NODES</span>
                              <span>{selectedSubdomainNodes.length} nodes</span>
                            </div>

                            {selectedSubdomainNodes.length > 0 ? (
                              <div className="node-list">
                                {selectedSubdomainNodes.map((node) => (
                                  <button
                                    className={`node-item ${selectedNodeId === node.id ? "selected" : ""}`}
                                    key={node.id}
                                    onClick={() => setSelectedNodeId(node.id)}
                                    type="button"
                                  >
                                    <div className="node-info">
                                      <strong>{node.name}</strong>
                                      <span>{node.node_type}</span>
                                    </div>
                                    <span className="node-status">{node.lifecycle_status}</span>
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <div className="empty-nodes">
                                <span>✧</span>
                                <strong>No knowledge nodes yet</strong>
                                <p>
                                  Knowledge nodes for this subdomain will appear here
                                  once added to your library.
                                </p>
                              </div>
                            )}

                            {selectedNode && (
                              <div className="node-detail">
                                <div className="node-detail-header">
                                  <h3>{selectedNode.name}</h3>
                                  <span>{selectedNode.node_type}</span>
                                </div>

                                <h4>What is it?</h4>
                                <p>{selectedNode.definition || "No definition available."}</p>

                                <h4>What can it do?</h4>
                                <ul>
                                  {selectedNode.capabilities?.map((item, index) => (
                                    <li key={index}>{item}</li>
                                  ))}
                                </ul>

                                <h4>Practical Examples</h4>
                                <ul>
                                  {selectedNode.practical_examples?.map((item, index) => (
                                    <li key={index}>{item}</li>
                                  ))}
                                </ul>

                                <h4>When to Choose It</h4>
                                <p>{selectedNode.when_to_choose || "No guidance available."}</p>

                                <h4>Lifecycle & Verification</h4>
                                <p>
                                  {selectedNode.lifecycle_status} · {selectedNode.review_status} ·{" "}
                                  {selectedNode.publication_status}
                                </p>

                                <h4>Documentation Notes</h4>
                                <p>
                                  {selectedNode.official_docs_summary || "No documentation notes available."}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="empty-search">No domain data available.</p>
                )}
              </div>
            </div>
          </section>

          <section className="contact-section" aria-labelledby="contact-heading">
            <div className="contact-copy">
              <div className="eyebrow">LET'S CONNECT</div>
              <h3 id="contact-heading">Contact &amp; Feedback</h3>
              <p>A small question. A suggestion. Or just hello.</p>
              <p className="contact-description">
                Have feedback, spotted something we could improve, or want to connect
                with us? We'd love to hear from you.
              </p>
            </div>
            <a
              className="contact-email"
              href="mailto:hello@celetious.com"
              aria-label="Email hello@celetious.com"
            >
              hello@celetious.com <span aria-hidden="true">↗</span>
            </a>
          </section>

          <footer className="page-footer">
            <span>WEB DEVELOPMENT ATLAS</span>
            <span>Built for learning. Designed for clarity.</span>
          </footer>
        </div>
      </section>
    </main>
  );

}