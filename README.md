# yns.aid — Personal Portfolio

A bilingual personal portfolio showcasing my work in artificial intelligence, web and mobile development, and UI/UX design.

Built with React, TypeScript, and Vite, the website combines an interactive public portfolio with an authenticated dashboard for managing projects, skills, and certificates.

## Overview

The portfolio presents my background, services, technical skills, and selected work in one place.

Portfolio content is connected to Supabase, so the dashboard can manage projects, skills, and certificates.

The application also includes an EmailJS contact form and a floating WhatsApp consultation link.

## Features

### Public Portfolio

- Hero section and personal introduction.
- About section with profile information.
- Services overview.
- Skills section connected to Supabase.
- Project gallery with the following filters
  - Websites
  - Mobile applications
  - AI applications
  - UI/UX design
  - Other
- Project cards with technology tags, live links, and GitHub links.
- Responsive project grid with a Swiper carousel for larger collections.
- Certificate gallery with image and PDF previews.
- EmailJS-powered contact form with loading and notification states.
- Floating WhatsApp link for consultation requests.
- Responsive layouts and animated interface elements.

### Language and Appearance

- Arabic and English translations using i18next.
- Browser language detection.
- Automatic RTL layout direction for Arabic.
- Light and dark theme support.

### Administration

- Authentication through Supabase Auth.
- Dashboard access requires a session and an administrator check.
- Skills creation, editing, and deletion.
- Project creation, editing, and deletion.
- Project image uploads to Supabase Storage.
- English and Arabic project descriptions.
- Certificate uploads and deletion.
- Page views, including repeat visits, with two charts
  - Monthly activity for the current year.
  - Daily activity for the current month.
- Sign-out functionality.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 18, TypeScript |
| Development and build | Vite, React SWC plugin |
| Styling | Tailwind CSS |
| UI components | shadcn/ui, Radix UI |
| Routing | React Router |
| Localization | i18next, react-i18next |
| Data, authentication, and storage | Supabase |
| Contact form | EmailJS |
| Animation | Framer Motion |
| Project carousel | Swiper |
| Dashboard charts | Recharts |
| Icons | Lucide React, React Icons |
| Notifications | Sonner and toast components |
| Code quality | ESLint |

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Public portfolio |
| `/login` | Authentication page |
| `/admin` | Administrator dashboard |
| `/update-password` | Password update page |
| Any unmatched route | Not-found page |

## Project Structure

```text
yns.aid/
├── public/                     # Public static files
├── src/
│   ├── components/
│   │   ├── assets/             # Images and component assets
│   │   ├── portfolio/          # Public portfolio sections
│   │   │   ├── About.tsx
│   │   │   ├── Contact.tsx
│   │   │   ├── FreeConsultation.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── MouseGlow.tsx
│   │   │   ├── Navbar.tsx
│   │   │   ├── Projects.tsx
│   │   │   ├── Services.tsx
│   │   │   ├── Skills.tsx
│   │   │   └── UseTrackVisitor.tsx
│   │   ├── ui/                 # Shared UI components
│   │   └── ProtectedRoute.tsx
│   ├── contexts/               # Authentication and theme contexts
│   ├── hooks/                  # Shared hooks
│   ├── i18n/                   # Translation resources
│   ├── lib/                    # Supabase client and utilities
│   ├── pages/                  # Application pages
│   ├── App.tsx                 # Providers and routing
│   ├── i18n.ts                 # Localization configuration
│   ├── index.css               # Global styles
│   └── main.tsx                # Application entry point
├── index.html
├── package.json
├── tailwind.config.ts
├── vercel.json
└── vite.config.ts
```

## Running Locally

### Prerequisites

- A Node.js version compatible with Vite 5.
- npm.
- A Supabase project configured for this application.
- An EmailJS account to enable contact form delivery.

### 1. Clone the repository

```bash
git clone https://github.com/Ynsaid/yns.aid.git
cd yns.aid
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure environment variables

Create a `.env.local` file in the project root. Both Supabase values are required to build. The last three variables enable the EmailJS contact form.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

VITE_SERVICE=your_emailjs_service_id
VITE_TEMPLATE=your_emailjs_template_id
VITE_PUBLIC_KEY=your_emailjs_public_key
```

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase client-side anonymous key |
| `VITE_SERVICE` | EmailJS service identifier |
| `VITE_TEMPLATE` | EmailJS contact form template identifier |
| `VITE_PUBLIC_KEY` | EmailJS public key |

EmailJS receives the following template fields. The application does not store messages in Supabase or display an inbox in the dashboard.

```text
user_name
user_email
message
```

Configure the corresponding variables in your EmailJS template.

### 4. Start the development server

```bash
npm run dev
```

The default local address is shown below.

```text
http://localhost:8080
```

Use the URL printed in the terminal if that port is unavailable.

## Supabase Configuration

The frontend expects an existing Supabase backend.

### Database Tables

The application uses the tables below.

| Table | Purpose |
| --- | --- |
| `skills` | Skill names, categories, and proficiency levels |
| `projects` | Project details and associated links |
| `certificates` | Certificate metadata and storage filenames |
| `Visitors` | Visit records used by dashboard statistics |

Preserve the exact table names, including the capitalization of `Visitors`.

A home page visit inserts only `user_agent` into `Visitors`. The database must supply `visited_at` with a timestamp default. Any other required columns need defaults or automatic values. The charts count page views, including multiple visits from the same person.

The project gallery uses these fields.

```text
id
title
description
description_ar
image
technologies
liveUrl
githubUrl
type
created_at
```

### Storage Buckets

Use these case-sensitive bucket IDs.

```text
project-images
Certificates
```

- `project-images` stores project images.
- `Certificates` stores certificate files.
- The frontend constructs public URLs for displaying these assets.

### Authentication and Access Control

Create and configure the appropriate account in Supabase Auth before using the administration dashboard.

The protected route calls `public.yns_is_portfolio_admin()` without arguments for the signed-in user. It loads the admin page only for a boolean `true` result. Allow the application’s `/update-password` URL in the Supabase Auth redirect settings for each trusted origin.

Run [review-access.sql](supabase/review-access.sql) in the Supabase SQL Editor to inspect the deployed project. This read-only query reports metadata about tables, policies, grants, buckets, visitor columns, and the admin function. It does not change any settings. Review the policy conditions as well as grants and test the expected behavior with separate roles in a staging project.

| Resource | Guest or signed-in non-admin | Administrator |
| --- | --- | --- |
| `skills`, `projects`, `certificates` | Read published content | Read and manage content |
| `Visitors` | Submit a page view without reading other visits | Read statistics |
| `project-images`, `Certificates` | Download published assets | Manage assets in these two buckets |

Enable RLS for the public tables and restrict management operations to administrators. Check that `storage.objects` policies limit writes to the intended bucket IDs and roles. Public bucket URLs expose files to anyone with the link. Keep private documents out of these buckets. Review who may change administrator membership separately.

- [Supabase Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Check TypeScript for the app and Vite config |
| `npm run build` | Run type checks and generate the production build |
| `npm run build:dev` | Run type checks and build using development mode |
| `npm run preview` | Preview the build locally |
| `npm run lint` | Run ESLint |

## Production Build

```bash
npm run build
```

Vite writes the generated files to `dist/`.

To preview that build locally, run the following command.

```bash
npm run preview
```

## Deployment

The repository includes a `vercel.json` rewrite configuration for client-side routing.

### Vercel Settings

```text
Framework preset: Vite
Build command: npm run build
Output directory: dist
```

Add the environment variables listed above to the hosting project's settings before building.

When deploying to another static hosting provider, configure an SPA fallback so routes such as `/login` and `/admin` load the application correctly when opened directly.

## Customization

| What to change | Where to look |
| --- | --- |
| Introductory content | `src/components/portfolio/Hero.tsx` |
| Biography and profile section | `src/components/portfolio/About.tsx` |
| Services | `src/components/portfolio/Services.tsx` |
| Contact details and email form | `src/components/portfolio/Contact.tsx` |
| WhatsApp consultation link | `src/components/portfolio/FreeConsultation.tsx` |
| Arabic and English text | `src/i18n/` |
| Global appearance | `src/index.css` and `tailwind.config.ts` |
| Routes | `src/App.tsx` |
| Supabase connection | `src/lib/supabase.tsx` |
| Projects, skills, and certificates | Administration dashboard and Supabase |


## Security Notes

- Never place a Supabase service-role key or other privileged credentials in frontend code.
- Enforce administrator permissions in the database and Storage policies.
- Review database and Storage policies before exposing administrative functionality.
- Configure the appropriate usage restrictions for the EmailJS integration.

## Author

GitHub: [@Ynsaid](https://github.com/Ynsaid)

Email: [younesaid2003@gmail.com](mailto:younesaid2003@gmail.com)

## License

No license file is currently included in this repository.
Add a license if you intend to grant explicit permissions for reuse or redistribution.
