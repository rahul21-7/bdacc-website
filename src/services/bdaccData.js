import { supabase } from "../lib/supabaseClient";

const GOOGLE_SHEET_URL =
  "https://docs.google.com/spreadsheets/d/1P8w1QZY4TaAEs-EkUgyn_YugIOxfHM87I47xTo3v0hs/gviz/tq?tqx=out:json";

export const FALLBACK_EVENTS = [
  {
    id: "evt-consultancy-sprint",
    title: "Applied Analytics & Student Consultancy Sprint",
    category: "competition",
    date: "2026-04-18",
    time: "10:00 AM – 5:00 PM",
    venue: "CSE Seminar Hall, NIT Warangal",
    image: null,
    shortDescription:
      "Solve real-world business analytics and forecasting briefs from campus and industry partners.",
    longDescription:
      "Teams work on structured datasets to deliver predictive models, KPI dashboards, and executive consulting recommendations evaluated by industry mentors and BDACC leads.",
    status: "open",
  },
  {
    id: "evt-sql-workshop",
    title: "SQL Knowledge & Analytics Project Workshop",
    category: "workshop",
    date: "2025-10-09",
    time: "6:00 PM",
    venue: "NAB, NIT Warangal",
    image: null,
    shortDescription:
      "Hands-on SQL workshop covering relational schemas, analytical window functions, and a live mini-project.",
    longDescription:
      "Bring your laptops to practice production SQL queries, query optimization, and relational schema design applied to real-world analytics scenarios.",
    status: "closed",
  },
  {
    id: "evt-freshers-2025",
    title: "Freshers' Orientation 2025",
    category: "workshop",
    date: "2025-09-22",
    time: "6:00 PM – 8:00 PM",
    venue: "CS 302, NIT Warangal",
    image: null,
    shortDescription:
      "Welcome session for incoming students to explore Big Data Analytics, AI projects, and consulting initiatives.",
    longDescription:
      "Join Big Data Analytics and Consulting Cell NIT Warangal to discover how to participate in student consultancy engagements, technical workshops, and competitions.",
    status: "closed",
  },
  {
    id: "evt-ai-modern-world",
    title: "Importance of AI in the Modern World",
    category: "competition",
    date: "2025-03-10",
    time: "All Day",
    venue: "NIT Warangal",
    image: null,
    shortDescription: "How AI systems and applied analytics are transforming modern industries.",
    longDescription:
      "A campus-wide ideation and analytics challenge exploring practical AI adoption, ethical deployment, and measurable business impact.",
    status: "closed",
  },
];

export const FALLBACK_PROJECTS = [
  {
    id: "proj-bdacc-portal",
    title: "BDACC Official Web Portal",
    description:
      "Responsive 3D club portal showcasing BDACC initiatives, team rosters, events, and student consultancy engagements.",
    category: "Web Development",
    details:
      "Architected with React.js, Tailwind CSS, interactive Three.js WebGL elements with managed asset lifecycles, and Supabase PostgreSQL + Auth.",
    techStack: ["React.js", "Three.js", "Tailwind CSS", "Supabase"],
    clientPartner: "BDACC NIT Warangal",
    githubLink: "https://github.com/rahul21-7/bdacc-website",
    visitLink: "/",
    leadName: "Dasari Rahul",
  },
  {
    id: "proj-email-agent",
    title: "Email Intelligence Agent",
    description:
      "Two-tier LLM system for email analytics telemetry and autonomous context-aware response generation.",
    category: "Artificial Intelligence",
    details:
      "Features an Analytics Layer for tracking response metrics and an Agent Layer utilizing LLMs for structured routing and draft automation.",
    techStack: ["Python", "LangGraph", "LLMs", "Analytics"],
    clientPartner: "BDACC AI Lab",
    githubLink: "https://github.com/bdaccell-nitw/email-intelligence-agent.git",
    visitLink: null,
    leadName: "BDACC AI Team",
  },
  {
    id: "proj-campus-consultancy",
    title: "Campus Cohort & Placement Analytics",
    description:
      "Student consultancy project modeling historical placement trends, skill readiness, and recruiter conversion pipelines.",
    category: "Student Consultancy",
    details:
      "Designed relational PostgreSQL views and interactive cohort dashboards to surface actionable preparation insights for NIT Warangal students.",
    techStack: ["Python", "SQL", "PostgreSQL", "Data Analytics"],
    clientPartner: "NITW Student Analytics Initiative",
    githubLink: "https://github.com/bdaccell-nitw",
    visitLink: null,
    leadName: "BDACC Consulting Team",
  },
];

export const FALLBACK_BLOGS = [
  {
    id: "blog-supabase-schemas",
    title: "Designing Relational Schemas Without Boilerplate CRUD",
    tag: "Data Engineering",
    date: "Feb 14, 2026",
    excerpt:
      "How BDACC leverages PostgreSQL foreign keys and Row Level Security in Supabase to serve dynamic club portals directly from the client.",
    content:
      "By modeling club entities—profiles, members, events, registrations, and consultancy projects—with strict PostgreSQL constraints and RLS policies, frontend applications can query and mutate relational data securely without maintaining repetitive REST boilerplate.",
    authorName: "Dasari Rahul",
  },
  {
    id: "blog-threejs-lifecycles",
    title: "Managing Three.js Asset Lifecycles in React SPAs",
    tag: "Artificial Intelligence",
    date: "Jan 20, 2026",
    excerpt:
      "Practical patterns for keeping interactive WebGL scenes responsive across routes by disposing geometries and scaling mesh complexity.",
    content:
      "Persisting a single WebGL canvas across route transitions, clamping device pixel ratios, and disposing imperatively created BufferGeometry and EdgesGeometry instances prevents GPU memory leaks and keeps frame times steady across desktop and mobile browsers.",
    authorName: "BDACC Web Team",
  },
  {
    id: "blog-student-consultancy",
    title: "Structuring Student Data Consultancy Engagements",
    tag: "Product Analysis",
    date: "Nov 10, 2025",
    excerpt:
      "A consulting framework for translating ambiguous stakeholder questions into measurable KPIs, clean data models, and actionable recommendations.",
    content:
      "Effective data consulting starts long before model training. Scoping success metrics, auditing schema quality, and delivering interpretable insights are what turn student analytics projects into real operational impact.",
    authorName: "BDACC Consulting Cell",
  },
];

export function normalizeProfileUrl(value) {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

async function fetchMembersFromSheet() {
  const response = await fetch(GOOGLE_SHEET_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch sheet: ${response.status}`);
  }
  const text = await response.text();
  const json = JSON.parse(
    text.substring(text.indexOf("{"), text.lastIndexOf("}") + 1)
  );
  const cols = json.table.cols.map((col) => col.label);
  const rows = json.table.rows || [];

  return rows
    .map((row, index) => {
      const obj = {};
      cols.forEach((label, colIndex) => {
        obj[label] = row.c[colIndex]?.v ?? "";
      });
      return {
        id: `sheet-${index + 1}`,
        name: obj["Name"],
        rollNumber: obj["ROLL NUMBER"],
        role: obj["Role"],
        teamLead: obj["Are you lead of a team? If yes, mention it"],
        image: obj["Image(YOUR PHOTO)"],
        linkedin: normalizeProfileUrl(obj["LINKEDIN URL"]),
        github: normalizeProfileUrl(obj["GITHUB URL"]),
        approved: true,
      };
    })
    .filter((m) => m.name);
}

export async function fetchMembers({ includeUnapproved = false } = {}) {
  if (supabase) {
    try {
      let query = supabase
        .from("members")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true });

      if (!includeUnapproved) {
        query = query.eq("approved", true);
      }

      const { data, error } = await query;
      if (!error && Array.isArray(data) && data.length > 0) {
        return {
          source: "supabase",
          members: data.map((row) => ({
            id: row.id,
            name: row.name,
            rollNumber: row.roll_number || "",
            role: row.role,
            teamLead: row.team_lead || "",
            batchYear: row.batch_year || null,
            image: row.image_url || "",
            linkedin: normalizeProfileUrl(row.linkedin_url),
            github: normalizeProfileUrl(row.github_url),
            approved: row.approved,
          })),
        };
      }
    } catch (err) {
      console.warn("Supabase members query fallback:", err);
    }
  }

  const sheetMembers = await fetchMembersFromSheet();
  return { source: "sheet", members: sheetMembers };
}

export async function fetchEvents() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .order("event_date", { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        return {
          source: "supabase",
          events: data.map((row) => ({
            id: row.id,
            title: row.title,
            category: row.category,
            date: row.event_date,
            time: row.event_time,
            venue: row.venue,
            image: row.image_url || null,
            shortDescription: row.short_description,
            longDescription: row.long_description || row.short_description,
            status: row.status,
          })),
        };
      }
    } catch (err) {
      console.warn("Supabase events query fallback:", err);
    }
  }

  return { source: "fallback", events: FALLBACK_EVENTS };
}

export async function registerForEvent({
  eventId,
  userId = null,
  attendeeName,
  attendeeEmail,
  rollNumber = "",
}) {
  if (!supabase) {
    throw new Error("Supabase is not configured for live registration.");
  }

  const payload = {
    event_id: eventId,
    user_id: userId,
    attendee_name: attendeeName.trim(),
    attendee_email: attendeeEmail.trim().toLowerCase(),
    roll_number: rollNumber.trim() || null,
  };

  // Avoid chaining .select() so unauthenticated (anon) visitors can register
  // under insert-only RLS without failing PostgREST SELECT policy checks.
  const { error } = await supabase.from("event_registrations").insert(payload);

  if (error) {
    if (error.code === "23505") {
      throw new Error("This email is already registered for this event.");
    }
    throw error;
  }

  return payload;
}

export async function fetchProjects() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("projects")
        .select("*, lead_member:members(name)")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        return {
          source: "supabase",
          projects: data.map((row) => ({
            id: row.id,
            title: row.title,
            description: row.description,
            category: row.category,
            details: row.details || row.description,
            techStack: Array.isArray(row.tech_stack) ? row.tech_stack : [],
            clientPartner: row.client_partner || "",
            githubLink: row.github_url || "",
            visitLink: row.live_url || null,
            leadName: row.lead_member?.name || "",
          })),
        };
      }
    } catch (err) {
      console.warn("Supabase projects query fallback:", err);
    }
  }

  return { source: "fallback", projects: FALLBACK_PROJECTS };
}

export async function fetchBlogs() {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("blog_posts")
        .select("*, author:members(name)")
        .eq("is_published", true)
        .order("published_at", { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        return {
          source: "supabase",
          blogs: data.map((row) => ({
            id: row.id,
            title: row.title,
            tag: row.tag,
            date: new Date(row.published_at).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            }),
            excerpt: row.excerpt,
            content: row.content || row.excerpt,
            authorName: row.author?.name || "BDACC Editorial",
          })),
        };
      }
    } catch (err) {
      console.warn("Supabase blog_posts query fallback:", err);
    }
  }

  return { source: "fallback", blogs: FALLBACK_BLOGS };
}

export async function fetchPortalStats() {
  const defaults = {
    projectsCount: FALLBACK_PROJECTS.length,
    membersCount: 18,
    eventsCount: FALLBACK_EVENTS.length,
    foundedYear: 2019,
  };

  if (!supabase) return defaults;

  try {
    const [projRes, memRes, evtRes] = await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase
        .from("members")
        .select("id", { count: "exact", head: true })
        .eq("approved", true),
      supabase.from("events").select("id", { count: "exact", head: true }),
    ]);

    return {
      projectsCount:
        !projRes.error && typeof projRes.count === "number" && projRes.count > 0
          ? projRes.count
          : defaults.projectsCount,
      membersCount:
        !memRes.error && typeof memRes.count === "number" && memRes.count > 0
          ? memRes.count
          : defaults.membersCount,
      eventsCount:
        !evtRes.error && typeof evtRes.count === "number" && evtRes.count > 0
          ? evtRes.count
          : defaults.eventsCount,
      foundedYear: defaults.foundedYear,
    };
  } catch {
    return defaults;
  }
}

/* ---------- Staff Portal CRUD via Supabase RLS (no boilerplate backend) ---------- */

export async function createEventRecord(payload) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const slug = `${payload.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

  const { data, error } = await supabase
    .from("events")
    .insert({
      title: payload.title,
      slug,
      category: payload.category,
      event_date: payload.date,
      event_time: payload.time,
      venue: payload.venue,
      short_description: payload.shortDescription,
      long_description: payload.longDescription || payload.shortDescription,
      status: payload.status || "open",
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateEventStatusRecord(id, status) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("events").update({ status }).eq("id", id);
  if (error) throw error;
}

export async function deleteEventRecord(id) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw error;
}

export async function createProjectRecord(payload) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("projects")
    .insert({
      title: payload.title,
      category: payload.category,
      description: payload.description,
      details: payload.details || payload.description,
      tech_stack: payload.techStack
        ? payload.techStack
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      client_partner: payload.clientPartner || null,
      github_url: payload.githubLink || null,
      live_url: payload.visitLink || null,
      is_featured: true,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProjectRecord(id) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw error;
}

export async function createMemberRecord(payload) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { data, error } = await supabase
    .from("members")
    .insert({
      name: payload.name,
      roll_number: payload.rollNumber || null,
      role: payload.role,
      team_lead: payload.teamLead || null,
      linkedin_url: normalizeProfileUrl(payload.linkedin) || null,
      github_url: normalizeProfileUrl(payload.github) || null,
      approved: true,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function toggleMemberApprovalRecord(id, approved) {
  if (!supabase) throw new Error("Supabase is not configured.");
  const { error } = await supabase
    .from("members")
    .update({ approved })
    .eq("id", id);
  if (error) throw error;
}
