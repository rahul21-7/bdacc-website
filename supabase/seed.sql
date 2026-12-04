-- Seed data for BDACC Official Web Portal
-- Run after supabase/schema.sql

insert into public.members (name, roll_number, role, team_lead, batch_year, linkedin_url, github_url, approved, display_order)
values
  ('Dasari Rahul', '24CSB1A12', 'Joint Secs(3rd years)', 'Web & AI Systems', 2028, 'https://linkedin.com/in/dasari-rahul-1440b1363', 'https://github.com/rahul21-7', true, 10)
on conflict (roll_number) do nothing;

insert into public.events (title, slug, category, event_date, event_time, venue, short_description, long_description, status)
values
  (
    'Applied Analytics & Student Consultancy Sprint',
    'applied-analytics-consultancy-sprint',
    'competition',
    '2026-04-18',
    '10:00 AM – 5:00 PM',
    'CSE Seminar Hall, NIT Warangal',
    'Solve real-world business analytics and forecasting briefs from campus and industry partners.',
    'Teams work on structured datasets to deliver predictive models, KPI dashboards, and executive consulting recommendations evaluated by industry mentors and BDACC leads.',
    'open'
  ),
  (
    'SQL Knowledge & Analytics Project Workshop',
    'sql-knowledge-project-workshop',
    'workshop',
    '2025-10-09',
    '6:00 PM',
    'NAB, NIT Warangal',
    'Hands-on SQL workshop covering relational schemas, analytical window functions, and a live mini-project.',
    'Bring your laptops to practice production SQL queries, query optimization, and relational schema design applied to real-world analytics scenarios.',
    'closed'
  ),
  (
    'Freshers Orientation 2025',
    'freshers-orientation-2025',
    'workshop',
    '2025-09-22',
    '6:00 PM – 8:00 PM',
    'CS 302, NIT Warangal',
    'Welcome session for incoming students to explore Big Data Analytics, AI projects, and consulting initiatives.',
    'Join BDACC NIT Warangal to learn how to participate in student consultancy engagements, technical workshops, and national data science competitions.',
    'closed'
  )
on conflict (slug) do nothing;

insert into public.projects (title, category, description, details, tech_stack, client_partner, github_url, live_url, is_featured)
values
  (
    'BDACC Official Web Portal',
    'Web Development',
    'Interactive 3D web portal showcasing BDACC initiatives, team rosters, events, and student consultancy work.',
    'Architected with React.js, Tailwind CSS, Three.js interactive shaders/particles, and Supabase PostgreSQL + Auth.',
    array['React.js', 'Three.js', 'Tailwind CSS', 'Supabase'],
    'BDACC NIT Warangal',
    'https://github.com/rahul21-7/bdacc-website',
    '/',
    true
  ),
  (
    'Email Intelligence Agent',
    'Artificial Intelligence',
    'Two-tier LLM system for automated email triage, response metric analytics, and context-aware reply drafting.',
    'Combines an analytics telemetry pipeline with an LLM agent layer for structured routing and draft generation.',
    array['Python', 'LangGraph', 'LLMs', 'Analytics'],
    'Internal R&D Initiative',
    'https://github.com/bdaccell-nitw/email-intelligence-agent',
    null,
    true
  ),
  (
    'Campus Placement & Cohort Analytics',
    'Student Consultancy',
    'Data-driven consulting dashboard analyzing historical placement trends, skill gaps, and recruiter conversion metrics.',
    'Built relational data pipelines and interactive cohort visualizations to guide student preparation tracks.',
    array['Python', 'SQL', 'PostgreSQL', 'Data Visualization'],
    'NITW Student Analytics Initiative',
    'https://github.com/bdaccell-nitw',
    null,
    true
  );

insert into public.blog_posts (title, slug, tag, excerpt, content, published_at, is_published)
values
  (
    'Designing Relational Schemas Without Boilerplate CRUD',
    'designing-relational-schemas-supabase',
    'Data Engineering',
    'How BDACC leverages PostgreSQL foreign keys and Row Level Security in Supabase to serve dynamic club portals directly from the client.',
    'By modeling club entities—profiles, members, events, registrations, and consultancy projects—with strict PostgreSQL constraints and RLS policies, frontend applications can query and mutate relational data securely without maintaining repetitive REST boilerplate.',
    '2026-02-14',
    true
  ),
  (
    'Managing Three.js Asset Lifecycles in React SPAs',
    'managing-threejs-asset-lifecycles-react',
    'Artificial Intelligence',
    'Practical patterns for keeping interactive WebGL scenes responsive across routes by disposing geometries and scaling mesh complexity.',
    'Persisting a single WebGL canvas across route transitions, clamping device pixel ratios, and disposing imperatively created BufferGeometry and EdgesGeometry instances prevents GPU memory leaks and keeps frame times steady on mobile and desktop browsers.',
    '2026-01-20',
    true
  ),
  (
    'Structuring Student Data Consultancy Engagements',
    'structuring-student-data-consultancy',
    'Product Analysis',
    'A consulting framework for translating ambiguous stakeholder questions into measurable KPIs, clean data models, and actionable recommendations.',
    'Effective data consulting starts long before model training. Scoping success metrics, auditing schema quality, and delivering interpretable insights are what turn student analytics projects into real operational impact.',
    '2025-11-10',
    true
  )
on conflict (slug) do nothing;
