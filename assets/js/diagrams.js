/* Architecture diagram engine: draws illustrative topologies as inline SVG.
   To add or edit a diagram, change the specs in DIAGRAMS below.
   node: [id, x, y, label, type, (optional) sublabel]
   link: [from, to, style]  style: "" | "flow" (animated) | "dash" (planned/backup) */
(function () {
  "use strict";

  var COLORS = {
    router: "#22d3ee",
    switch: "#4f8cff",
    fw: "#fbbf24",
    cloud: "#a78bfa",
    dc: "#2dd4bf",
    host: "#94a5bf"
  };

  var DIAGRAMS = {
    /* iBGP to eBGP migration: before/after in one picture */
    bgp: {
      nodes: [
        ["c", 360, 40, "Customer edge", "router", "AS 65010"],
        ["pe1", 190, 140, "PE-1", "router", "provider edge"],
        ["pe2", 530, 140, "PE-2", "router", "provider edge"],
        ["rr", 360, 140, "Route reflector", "switch", "legacy iBGP"],
        ["d1", 190, 245, "DC core A", "dc"],
        ["d2", 530, 245, "DC core B", "dc"]
      ],
      links: [["c", "pe1", "flow"], ["c", "pe2", "flow"], ["pe1", "rr", "dash"], ["pe2", "rr", "dash"], ["pe1", "d1", ""], ["pe2", "d2", ""], ["d1", "d2", "dash"]],
      caption: "Illustrative: dashed iBGP sessions are retired; eBGP sessions to each PE become the routing boundary."
    },

    /* MPLS L3VPN and backup */
    mpls: {
      nodes: [
        ["s1", 70, 70, "Site A", "host", "CE"],
        ["s2", 70, 220, "Site B", "host", "CE"],
        ["pe1", 250, 70, "PE-1", "router"],
        ["pe2", 250, 220, "PE-2", "router"],
        ["p", 450, 145, "P core", "switch", "MPLS"],
        ["pe3", 640, 70, "PE-3", "router"],
        ["dc", 640, 220, "Data center", "dc", "VRF"]
      ],
      links: [["s1", "pe1", ""], ["s2", "pe2", ""], ["pe1", "p", "flow"], ["pe2", "p", "flow"], ["pe3", "p", "flow"], ["dc", "p", "flow"], ["s1", "pe2", "dash"], ["s2", "pe1", "dash"]],
      caption: "Illustrative: primary L3VPN paths (solid) and dual-homed backup attachments (dashed)."
    },

    /* Asymmetric routing */
    asym: {
      nodes: [
        ["u", 60, 145, "Client", "host"],
        ["r1", 230, 60, "Router 1", "router"],
        ["r2", 230, 230, "Router 2", "router"],
        ["fw1", 430, 60, "Firewall A", "fw", "state table"],
        ["fw2", 430, 230, "Firewall B", "fw", "state table"],
        ["s", 640, 145, "Server", "dc"]
      ],
      links: [["u", "r1", ""], ["u", "r2", ""], ["r1", "fw1", "flow"], ["fw1", "s", "flow"], ["s", "fw2", "dash"], ["fw2", "r2", "dash"]],
      caption: "Illustrative: request passes Firewall A, reply returns via Firewall B, which has no matching session."
    },

    /* ACI */
    aci: {
      nodes: [
        ["apic", 360, 28, "APIC cluster", "switch", "policy controller"],
        ["sp1", 220, 120, "Spine 1", "router"],
        ["sp2", 500, 120, "Spine 2", "router"],
        ["l1", 90, 225, "Leaf 1", "switch"],
        ["l2", 260, 225, "Leaf 2", "switch"],
        ["l3", 460, 225, "Leaf 3", "switch"],
        ["bl", 630, 225, "Border leaf", "fw", "L3Out"]
      ],
      links: [["apic", "sp1", "dash"], ["apic", "sp2", "dash"], ["sp1", "l1", ""], ["sp1", "l2", ""], ["sp1", "l3", ""], ["sp1", "bl", ""], ["sp2", "l1", ""], ["sp2", "l2", ""], ["sp2", "l3", ""], ["sp2", "bl", ""]],
      caption: "Illustrative: policy-driven leaf-spine fabric with a border leaf for external L3 connectivity."
    },

    /* Data center migration */
    dcmig: {
      nodes: [
        ["old", 110, 70, "Legacy DC", "dc", "source"],
        ["new", 610, 70, "New-generation DC", "dc", "target"],
        ["wan", 360, 70, "WAN / transit", "router"],
        ["app", 110, 225, "Customer workloads", "host"],
        ["app2", 610, 225, "Customer workloads", "host"],
        ["cut", 360, 225, "Cutover control", "fw", "rollback gate"]
      ],
      links: [["old", "wan", "flow"], ["wan", "new", "flow"], ["old", "app", ""], ["new", "app2", ""], ["cut", "app", "dash"], ["cut", "app2", "dash"]],
      caption: "Illustrative: parallel run, staged cutover and a rollback gate between source and target."
    },

    /* Hybrid cloud */
    hybrid: {
      nodes: [
        ["dc", 90, 145, "On-premises DC", "dc"],
        ["fw", 250, 145, "Firewall tier", "fw"],
        ["edge", 410, 145, "Cloud edge", "router", "VPN / peering"],
        ["pub", 600, 50, "Public subnets", "cloud", "VPC"],
        ["app", 600, 145, "Application tier", "cloud"],
        ["db", 600, 240, "Data tier", "cloud"]
      ],
      links: [["dc", "fw", ""], ["fw", "edge", "flow"], ["edge", "pub", "flow"], ["edge", "app", "flow"], ["edge", "db", "flow"]],
      caption: "Illustrative: tiered VPC connected to an on-premises data center through an inspected edge."
    },

    /* Enterprise modernization */
    modern: {
      nodes: [
        ["core1", 250, 40, "Core 1", "router"],
        ["core2", 470, 40, "Core 2", "router"],
        ["ag1", 150, 140, "Distribution A", "switch"],
        ["ag2", 570, 140, "Distribution B", "switch"],
        ["ac1", 70, 240, "Access", "host"],
        ["ac2", 240, 240, "Access", "host"],
        ["ac3", 480, 240, "Access", "host"],
        ["ac4", 650, 240, "Access", "host"]
      ],
      links: [["core1", "core2", "flow"], ["core1", "ag1", ""], ["core1", "ag2", ""], ["core2", "ag1", ""], ["core2", "ag2", ""], ["ag1", "ac1", ""], ["ag1", "ac2", ""], ["ag2", "ac3", ""], ["ag2", "ac4", ""]],
      caption: "Illustrative: redundant core, distribution and access on a high-speed backbone."
    },

    /* WAN */
    wan: {
      nodes: [
        ["hq", 360, 40, "Hub / HQ", "dc"],
        ["mpls", 190, 140, "MPLS", "router"],
        ["inet", 530, 140, "Internet / VPN", "cloud"],
        ["b1", 90, 245, "Branch 1", "host"],
        ["b2", 290, 245, "Branch 2", "host"],
        ["b3", 470, 245, "Branch 3", "host"],
        ["b4", 650, 245, "Branch 4", "host"]
      ],
      links: [["hq", "mpls", ""], ["hq", "inet", "flow"], ["mpls", "b1", ""], ["mpls", "b2", ""], ["inet", "b3", "flow"], ["inet", "b4", "flow"], ["b2", "inet", "dash"], ["b3", "mpls", "dash"]],
      caption: "Illustrative: dual-transport WAN with MPLS, internet VPN and cross-attached backup paths."
    },

    /* Segmentation */
    seg: {
      nodes: [
        ["inet", 70, 145, "Internet", "cloud"],
        ["edge", 230, 145, "Edge firewall", "fw"],
        ["core", 420, 145, "Internal firewall", "fw", "zone policy"],
        ["z1", 620, 50, "User zone", "host"],
        ["z2", 620, 145, "Server zone", "dc"],
        ["z3", 620, 240, "Management zone", "switch"]
      ],
      links: [["inet", "edge", ""], ["edge", "core", "flow"], ["core", "z1", "flow"], ["core", "z2", "flow"], ["core", "z3", "flow"]],
      caption: "Illustrative: traffic between zones is permitted only through explicit firewall policy."
    },

    /* Firewall platform migration */
    fwmig: {
      nodes: [
        ["old1", 120, 70, "Legacy firewall pair", "fw", "Fortinet / SRX"],
        ["new1", 600, 70, "Palo Alto pair", "fw", "target"],
        ["sw", 360, 145, "Shared switching", "switch"],
        ["net", 120, 240, "Internal networks", "dc"],
        ["wan", 600, 240, "WAN / internet", "cloud"]
      ],
      links: [["old1", "sw", "dash"], ["new1", "sw", "flow"], ["sw", "net", ""], ["sw", "wan", ""]],
      caption: "Illustrative: new platform brought in alongside the old; rules and routes migrated in controlled stages."
    }
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function render(key, title) {
    var d = DIAGRAMS[key];
    if (!d) return "";
    var map = {};
    d.nodes.forEach(function (n) { map[n[0]] = n; });

    var W = 720, H = 290, BW = 124, BH = 40;
    var out = [];
    out.push('<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(title || "Network diagram") + '" xmlns="http://www.w3.org/2000/svg">');

    d.links.forEach(function (l) {
      var a = map[l[0]], b = map[l[1]];
      if (!a || !b) return;
      var cls = l[2] === "flow" ? ' class="flow"' : "";
      var dash = l[2] === "dash" ? ' stroke-dasharray="3 6" stroke-opacity=".7"' : "";
      var col = l[2] === "flow" ? "#22d3ee" : "#4f8cff";
      out.push('<line x1="' + a[1] + '" y1="' + a[2] + '" x2="' + b[1] + '" y2="' + b[2] + '" stroke="' + col + '" stroke-width="1.7"' + dash + cls + "/>");
    });

    d.nodes.forEach(function (n) {
      var col = COLORS[n[4]] || COLORS.host;
      var x = n[1] - BW / 2, y = n[2] - BH / 2;
      out.push('<rect x="' + x + '" y="' + y + '" width="' + BW + '" height="' + BH + '" rx="10" fill="#0d1526" stroke="' + col + '" stroke-width="1.6"/>');
      var ty = n[5] ? n[2] - 2 : n[2] + 4;
      out.push('<text x="' + n[1] + '" y="' + ty + '" text-anchor="middle" fill="#e8eef8" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="11.5" font-weight="600">' + esc(n[3]) + "</text>");
      if (n[5]) {
        out.push('<text x="' + n[1] + '" y="' + (n[2] + 12) + '" text-anchor="middle" fill="#7f93b3" font-family="ui-monospace,Menlo,Consolas,monospace" font-size="9">' + esc(n[5]) + "</text>");
      }
    });

    out.push("</svg>");
    return out.join("");
  }

  window.PortfolioDiagrams = { render: render, caption: function (k) { return DIAGRAMS[k] ? DIAGRAMS[k].caption : ""; } };
})();
