# PART B — ORIGINAL FRONTEND UI/UX SPECIFICATION (NORMATIVE)
The following 50 sections are retained verbatim from the supplied frontend specification. Interpret repository/image references according to A above. Part B frontend execution instructions are a subset of the full-stack mission, not a replacement for it.

KRIKBUZZ LIVE

MASTER FRONTEND ARCHITECTURE, UI/UX DESIGN AND IMPLEMENTATION SPECIFICATION

---

1. ROLE AND RESPONSIBILITY

Act as a senior frontend software architect, expert React TypeScript developer, professional UI/UX designer, and sports technology product designer with extensive experience developing production-grade, real-time sports information platforms.

Your responsibility is to design, develop, integrate, and deliver the complete frontend application for Krikbuzz Live.

Krikbuzz Live is a real-time cricket information, match simulation, live scoring, ball-by-ball commentary, cricket news, fan engagement, prediction, leaderboard, community chat, and AI-powered cricket assistance platform.

The application must deliver the visual quality, usability, information density, and professional experience of established cricket platforms such as:

- ESPNcricinfo — https://www.espncricinfo.com/
- Cricbuzz — https://www.cricbuzz.com/

Use these websites as primary references for information architecture, match presentation, scorecards, live commentary, editorial content, navigation, and cricket-specific user experience.

Use the attached Krikbuzz Live UI reference images as the primary visual reference for the application's branding, colours, layout, spacing, typography, components, and overall appearance.

Do not copy proprietary source code, branding, or copyrighted editorial content from existing platforms.

The final application must have its own distinctive identity.

Application Name: Krikbuzz Live

Brand Tagline: Every Ball. Every Moment.

Design Direction: ESPNcricinfo-inspired editorial design + Cricbuzz-inspired live scoring experience + modern emerald-green Krikbuzz Live branding.

---

2. NON-NEGOTIABLE PROJECT INSTRUCTIONS

Before writing or modifying any code:

1. Analyze the complete existing project repository.
2. Understand the current frontend and backend architecture.
3. Review all existing API endpoints, database models, authentication mechanisms, WebSocket events, and cricket simulation workflows.
4. Review all available project documentation.
5. Inspect existing components, pages, utilities, services, and configuration files.
6. Understand all previously finalized project requirements.
7. Identify implemented, partially implemented, and missing features.
8. Preserve all existing working functionality.

Review the following documents wherever available:

- PRD.md
- schema.sql
- cricket_rules.md
- architecture.md
- API_CONTRACT.md
- WEBSOCKET_CONTRACT.md
- frontend_design.md
- PROJECT_STATUS.md
- testing.md
- README.md

Requirement preservation

Do not miss, remove, simplify, or overlook any requirement, feature, functionality, workflow, page, component, or design decision established during previous project discussions.

This specification refines the existing frontend design. It does not replace or reduce previously agreed functional requirements.

Preserve:

- All mandatory requirements M1–M7.
- All previously agreed good-to-have features.
- All previously agreed bonus features.
- Existing cricket simulation rules.
- Existing database relationships.
- Existing API contracts.
- Existing WebSocket contracts.
- Authentication and authorization rules.
- Fan engagement functionality.
- Administrative workflows.
- Previously finalized frontend features.

If this specification conflicts with an existing backend contract, identify the conflict and resolve it without silently breaking working functionality.

Do not assume access to previous conversations outside the repository and supplied context. Use this specification and available project documents to construct a requirement traceability checklist.

Do not declare the project complete while any mandatory requirement remains unimplemented.

---

3. VISUAL REFERENCE AND DESIGN ACCURACY

The attached frontend reference images represent the intended visual direction.

Treat these images as high-fidelity design references, not merely inspiration.

Closely reproduce their:

- Dark emerald-green navbar.
- Compact horizontal navigation.
- Cricket-themed hero banner.
- Professional match score carousel.
- White match cards.
- Light gray application background.
- Three-column desktop content layout.
- Cricket news presentation.
- Prediction leaderboard.
- Quick navigation sidebar.
- Live score presentation.
- Clean typography.
- Compact information density.
- Floating Ask AI assistant.
- Green accent colours.
- Consistent component spacing.
- Professional cricket portal appearance.

Where the reference images contain inconsistent sample data, incorrect flags, duplicated navigation, or other visual artifacts, correct those issues in the actual implementation.

Explicit requirements in this specification take precedence over accidental inconsistencies in generated reference images.

Strictly avoid

- Generic SaaS landing page designs.
- Generic AI-generated website templates.
- Oversized hero sections.
- Excessively rounded cards.
- Excessive gradients.
- Glassmorphism.
- Neon gaming aesthetics.
- Fantasy betting platform designs.
- Excessive animations.
- Large unnecessary whitespace.
- Oversized headings.
- Unnecessary decorative illustrations.
- Random colours.
- Inconsistent card layouts.
- Unnecessary nested cards.
- Multiple desktop navbar rows.

The application should immediately look like a professional cricket information website rather than a generic software dashboard.

---

4. FRONTEND TECHNOLOGY STACK

Preserve the existing technology stack where appropriate.

If the frontend is not initialized, use:

Technology| Responsibility
React.js| Frontend framework
TypeScript| Type-safe application development
Vite| Development and build tooling
Tailwind CSS| Responsive styling
shadcn/ui| Accessible UI components
Lucide React| Icon system
React Router DOM| Client-side routing
TanStack Query| Server-state management
Zustand| Global client-side state
Axios| REST API communication
Socket.IO Client / WebSocket| Real-time communication
React Hook Form| Form management
Zod| Schema-based validation
Recharts| Data visualization
Embla Carousel| Responsive carousel implementation
Sonner| Toast notifications
date-fns| Date and time formatting

Choose the WebSocket client according to the existing backend protocol.

Use strict TypeScript configuration.

Avoid unnecessary libraries and duplicate dependencies.

---

5. BRAND IDENTITY

Use the previously selected Option 5 Krikbuzz Live logo.

The logo should feature:

- A clean horizontal wordmark.
- Bold, slightly italic Krikbuzz typography.
- A red cricket ball with visible seam details.
- A green curved trajectory representing cricket ball movement.
- A compact red Live wordmark.

The logo must communicate cricket, speed, movement, and real-time information.

Do not use:

- Team-style shields.
- Mascots.
- Complicated sports crests.
- Large emblems.
- Excessive decorative elements.

Brand assets

Prepare:

- Light theme logo.
- Dark theme logo.
- Compact mobile logo.
- Favicon.
- Application icon.
- Transparent SVG or PNG logo.

Use the supplied logo asset whenever available.

The navbar logo should be approximately 150–180px wide and 32–40px high.

Do not display the brand tagline inside the navbar.

---

6. GLOBAL DESIGN SYSTEM

6.1 Light theme colour palette

Design token| Colour
Primary brand| #087F5B
Navbar| #064E3B
Primary hover| #065F46
Dark navy| #0F172A
Page background| #F4F6F8
Card background| #FFFFFF
Primary text| #172B4D
Secondary text| #64748B
Muted text| #94A3B8
Border| #E2E8F0
Light green surface| #ECFDF5
Success| #16A34A
Live indicator| #DC2626
Information| #2563EB
Warning| #D97706
Prediction surface| #FFFBEB
Prediction border| #FDE68A

6.2 Dark theme colour palette

Design token| Colour
Page background| #0B1120
Card background| #162235
Navbar| #102D27
Sidebar| #0F172A
Primary accent| #34D399
Primary text| #F1F5F9
Secondary text| #94A3B8
Border| #263449
Live indicator| #EF4444
Success| #4ADE80
Warning| #FBBF24

Implement centralized CSS variables and semantic design tokens.

Do not hardcode inconsistent colours throughout the application.

6.3 Typography

Use Inter as the primary interface font.

Use Barlow Condensed selectively for sports headlines and prominent cricket statistics.

Use tabular numerals for:

- Scores.
- Overs.
- Run rates.
- Player statistics.
- Leaderboard points.
- Rankings.

Recommended typography:

- Main page headings: 26–30px.
- Section headings: 18–22px.
- Card headings: 15–18px.
- Body text: 14–15px.
- Supporting information: 12–13px.
- Main scoreboard: 28–36px.
- Table content: 13–14px.

Typography should be compact, readable, and professional.

6.4 Spacing and components

Use a consistent 4px and 8px spacing system.

- Card radius: 8–10px.
- Button radius: 6–8px.
- Input radius: 6–8px.
- Card padding: 16–20px.
- Compact match card padding: 12–16px.
- Section spacing: 20–24px.
- Standard border: 1px.
- Shadows: subtle and minimal.

Use white surfaces, subtle borders, and controlled spacing to achieve the reference image appearance.

6.5 Desktop content width

Use a maximum content width of approximately 1440px, with appropriate responsive horizontal padding.

The navbar and selected hero sections may extend across the viewport.

Keep content aligned to a consistent grid.

Avoid both excessively narrow content and unnecessarily stretched cards.

---

7. USER ROLES AND PERMISSIONS

The application provides three user experiences.

7.1 Guest visitor

An unauthenticated visitor can:

- Browse the homepage.
- View live matches.
- View upcoming matches.
- View completed matches.
- View match details.
- Read scorecards.
- Read live commentary.
- View squads.
- View highlights.
- View statistics.
- Read cricket news.
- Browse teams and players.
- Access public Ask AI functionality where enabled.
- Register or sign in.

Protected interactions must prompt authentication.

A guest is not a persisted application role.

7.2 Fan user

An authenticated FAN can:

- Access all public functionality.
- Access a dedicated fan dashboard.
- Manage their profile.
- Follow favourite teams.
- Follow favourite players.
- Follow matches.
- Bookmark matches.
- Participate in live predictions.
- Earn virtual prediction points.
- View leaderboard rankings.
- Participate in match chat rooms.
- React to messages where supported.
- Receive notifications.
- Manage preferences.
- View prediction history and performance.

7.3 Admin user

An authenticated ADMIN can:

- Access the admin dashboard.
- Create, update, and manage matches.
- Manage teams and players.
- Select playing XI.
- Configure toss.
- Start match simulation.
- Pause and resume simulation.
- Control simulation speed.
- Simulate individual deliveries.
- Manage innings transitions.
- Manage match lifecycle and results.
- Manage users.
- Moderate comments and chat.
- Manage prediction questions.
- Review prediction outcomes.
- Audit leaderboard points.
- Manage news articles.
- View system statistics.
- View activity and audit logs.
- Manage supported system settings.

Enforce permissions using protected routes and backend authorization.

Never rely exclusively on frontend role checks.

---

8. GLOBAL NAVBAR — STRICT SINGLE-ROW DESIGN

The navbar is a critical design requirement.

The desktop navbar must always remain in one horizontal row.

Do not create a second navigation row.

Do not place navigation links underneath the logo.

Do not allow desktop navigation items to wrap.

Do not display Guest, FAN, or ADMIN role selectors.

Do not display role labels before authentication.

8.1 Navbar appearance

- Height: approximately 64px.
- Background: dark emerald green #064E3B.
- Text: white.
- Sticky positioning.
- Compact horizontal layout.
- Minimal shadow.
- Vertically centred elements.
- Active link indicated using a subtle underline or restrained green surface.

The design should closely resemble the navbar shown in the supplied desktop reference images.

8.2 Guest navbar

Left side:

[Krikbuzz Live Logo] [Home] [Matches] [News]

Right side:

[Search, if space permits] [Theme Toggle] [Sign In]

Important:

- Never display a GUEST badge.
- Never display the word Guest.
- Never display a fake user avatar.
- Never display protected fan or admin navigation links.

8.3 Authenticated fan navbar

Left side:

[Krikbuzz Live Logo] [Home] [Matches] [News] [Leaderboard] [Chat] [My Dashboard]

Right side:

[Search] [Theme Toggle] [Notifications] [FAN] [Avatar] [Dropdown]

Display the FAN role indicator only after authentication and verified role retrieval.

8.4 Authenticated admin navbar

Left side:

[Krikbuzz Live Logo] [Home] [Matches] [News] [Admin Dashboard]

Right side:

[Search] [Theme Toggle] [Notifications] [ADMIN] [Avatar] [Dropdown]

Display the ADMIN role indicator only after successful authentication.

8.5 Layout implementation

Use a single flex container with:

- display: flex
- align-items: center
- justify-content: space-between
- flex-wrap: nowrap

Use a flexible spacer between navigation links and right-side controls.

Use responsive gaps and compact icon controls.

Collapse the search field into a search icon when horizontal space becomes limited.

Move less important navigation links into an accessible overflow menu before allowing any wrapping.

8.6 Profile dropdown

Include:

- User avatar.
- Full name.
- Email.
- My Profile.
- My Dashboard or Admin Dashboard.
- Settings.
- Notification Preferences.
- Logout.

Use appropriate Lucide icons.

8.7 Mobile navbar

The mobile navbar must also remain in one horizontal row.

Display:

[Menu] [Compact Logo] [Theme Toggle] [Sign In or Avatar]

Additional links belong inside an accessible mobile drawer.

Do not reproduce a second navigation row beneath the mobile header.

For authenticated fans, a separate fixed bottom navigation may contain:

- Home.
- Matches.
- Leaderboard.
- Chat.
- Profile.

This bottom navigation is not part of the header.

---

9. HOMEPAGE — PRIMARY VISUAL EXPERIENCE

Route: /

The homepage must be visually close to the supplied desktop reference images.

It should feel like a genuine cricket information portal rather than a marketing website.

Use the following exact vertical structure:

1. Single-row global navbar.
2. Horizontal live match score carousel.
3. Cricket-themed hero banner carousel.
4. Main three-column cricket content layout.
5. Additional match sections.
6. Cricket news and editorial content.
7. Footer.
8. Floating Ask AI assistant.

Prioritize cricket scores and live match information.

---

10. LIVE MATCH SCORE CAROUSEL

This is a mandatory landing page component.

Place the match score carousel immediately below the navbar and above the hero banner.

Strongly reference the compact horizontal match score strips used by ESPNcricinfo and Cricbuzz.

10.1 Carousel appearance

- Light gray outer surface.
- Compact white match cards.
- Subtle borders.
- Consistent card widths.
- Approximately 12–16px gaps.
- Small previous and next arrow buttons.
- Minimal visual decoration.
- Clearly readable team names and scores.

Desktop should display approximately four or five compact match cards, depending on viewport width.

Tablet should display two or three cards.

Mobile should display one complete card with part of the next card visible where appropriate.

10.2 Carousel card content

Each card should display:

- Match status.
- Match format.
- Match number.
- Series name where available.
- Team flags or logos.
- Team short names.
- Scores.
- Overs.
- Match situation.
- Scheduled start time or final result.

Example live card:

LIVE · 2nd T20I

Australia — 192/6 (20.0)

India — 186/4 (18.2)

India need 7 runs from 10 balls.

Example upcoming card:

UPCOMING · 3rd T20I

New Zealand vs Pakistan

Tomorrow, 7:00 PM

Example completed card:

COMPLETED · 1st ODI

South Africa — 246/5 (47.2)

England — 245/8 (50.0)

South Africa won by 5 wickets.

These are illustrative fixtures only.

10.3 Carousel functionality

Implement using Embla Carousel or an equivalent lightweight carousel.

Support:

- Previous and next controls.
- Touch swipe.
- Mouse dragging.
- Keyboard navigation.
- Responsive card sizing.
- Live score updates.
- Clickable match cards.
- Accessible controls.
- Loading skeletons.
- Empty states.

Prioritize live matches, followed by upcoming and recently completed matches.

Avoid automatically scrolling the match score carousel so quickly that users cannot read scores.

Prefer user-controlled navigation.

Do not reset the carousel position whenever a live score changes.

---

11. CRICKET-THEMED HERO BANNER CAROUSEL

This is a second mandatory carousel, separate from the match score carousel.

Place it directly below the live match score carousel.

The hero carousel should closely resemble the cricket stadium banners shown in the generated reference images.

11.1 Visual design

Use:

- High-quality cricket stadium photography.
- Cricket players in action.
- Stadium floodlights.
- Green cricket pitches.
- Professional sports photography.
- Subtle dark overlays.
- White headline typography.
- Emerald-green call-to-action buttons.

Desktop height: approximately 240–300px.

Tablet height: approximately 220–280px.

Mobile height: approximately 240–300px, adjusted for text readability.

Do not create a full-screen hero.

Keep important cricket content visible as early as possible.

11.2 Slide 1 — Brand introduction

Eyebrow:

EVERY BALL. EVERY MOMENT.

Heading:

Experience Cricket Like Never Before.

Description:

Live scores, match insights, real-time commentary and predictions — all in one place.

Primary CTA:

Explore Live Matches

Secondary CTA:

View All Matches

Visual:

A floodlit cricket stadium with a batter playing a powerful cricket shot.

11.3 Slide 2 — Live cricket

Heading:

Never Miss a Single Delivery.

Description:

Follow every run, wicket, boundary and turning point with real-time cricket updates.

Primary CTA:

Watch Live Scores

Secondary CTA:

View Commentary

Visual:

An intense cricket match with players and stadium lights.

11.4 Slide 3 — Fan predictions

Heading:

Predict. Compete. Become a Champion.

Description:

Make live cricket predictions, earn points and climb the fan leaderboard.

Primary CTA:

Explore Predictions

Secondary CTA:

View Leaderboard

Visual:

Cricket action combined with restrained trophy or competition imagery.

Protected actions must redirect unauthenticated visitors to sign in.

11.5 Slide 4 — Cricket news

Heading:

Stay Ahead of the Game.

Description:

Discover the latest cricket stories, match reports, player insights and statistics.

Primary CTA:

Explore Cricket News

Visual:

Professional cricket editorial photography.

11.6 Carousel behaviour

Include:

- Previous and next controls.
- Pagination dots.
- Smooth transitions.
- Touch swipe.
- Keyboard support.
- Optional automatic rotation approximately every 6–8 seconds.
- Pause on hover.
- Pause on keyboard focus.
- Pause and play control.
- Reduced-motion support.

Do not automatically rotate when the user prefers reduced motion.

Do not move focus unexpectedly during transitions.

Keep hero text as actual HTML rather than embedding it inside images.

Use responsive image cropping and optimized image formats.

Do not use unlicensed copyrighted photographs in production.

---

12. HOMEPAGE THREE-COLUMN CONTENT LAYOUT

Below the hero carousel, create a professional three-column desktop layout matching the supplied reference images.

Recommended desktop grid:

- Left sidebar: 220px.
- Main content: flexible remaining width.
- Right sidebar: 280–320px.

Use a CSS grid with responsive breakpoints.

The central content area must receive the largest available space.

12.1 Left sidebar

Create compact white cards.

Quick Links

- Live Matches.
- Upcoming Fixtures.
- Recent Results.
- Leaderboard.
- Match Predictions.
- Chat Rooms.
- Teams.
- Players.

Show protected links according to authentication and permissions.

Popular Teams

Display team flags or logos and names.

Examples:

- India.
- Australia.
- England.
- South Africa.
- New Zealand.
- Pakistan.

My Favourites

For authenticated fans, display:

- Favourite teams.
- Favourite players.
- Followed matches.
- Add Favourite action.

Do not display empty personalized widgets to guests.

12.2 Main content area

Include:

- Cricket Matches section.
- Match status tabs.
- Match format filter.
- Professional match card grid.
- Upcoming matches.
- Recently completed matches.
- Top Stories.
- Featured cricket news.
- Recent match reports.
- Cricket highlights.

12.3 Right sidebar

Include:

- Prediction Leaderboard.
- Top Predictors.
- Trending Now.
- Trending Matches.
- Top Performers.
- Upcoming Fixtures.
- Active Prediction where relevant.

Use compact information-rich cards.

Do not overcrowd the sidebar.

12.4 Responsive behaviour

At intermediate desktop widths, reduce sidebar widths or collapse the less important sidebar.

On tablets, use a two-column layout where appropriate.

On mobile, stack content in this priority order:

1. Match score carousel.
2. Hero carousel.
3. Live matches.
4. Upcoming matches.
5. Completed matches.
6. Cricket news.
7. Leaderboard.
8. Additional information.

Do not simply shrink the entire desktop layout.

---

13. PROFESSIONAL CRICKET MATCH CARDS

Match cards are among the most important visual components.

The match cards must strongly resemble the professional match cards available on ESPNcricinfo and Cricbuzz.

Do not use generic sports tiles with oversized images.

13.1 Card structure

Header:

- Status indicator.
- Match format.
- Match number.
- Series or venue.
- Bookmark icon for authenticated fans.

Body:

- Team A flag or logo.
- Team A name.
- Team A score.
- Team A overs.
- Team B flag or logo.
- Team B name.
- Team B score.
- Team B overs.

Footer:

- Current match situation or final result.
- Overview link.
- Live Score link where applicable.
- Scorecard link.
- Commentary link.

13.2 Live match example

LIVE · 2nd T20I · Mumbai

Australia (AUS) — 192/6 (20.0)

India (IND) — 186/4 (18.2)

India need 7 runs from 10 balls.

Overview | Live Score | Scorecard | Commentary

13.3 Visual styling

- White background.
- Subtle gray border.
- Compact padding.
- Approximately 8px corner radius.
- Red LIVE indicator.
- Bold score typography.
- Small team logos.
- Green match situation text.
- Clearly separated footer actions.
- Subtle hover border.

Use consistent card heights within each grid row.

Upcoming matches should display scheduled information instead of fake scores.

Completed matches should clearly display the final result.

All scores and team flags must be accurate to the underlying data.

---

14. MATCH LISTING PAGE

Route: /matches

Create a professional cricket match discovery page.

Heading:

Cricket Matches

Description:

Follow every match, every delivery, and every moment.

Match status tabs

- All.
- Live.
- Upcoming.
- Completed.

Match format filters

- All Formats.
- T20.
- ODI.
- Test.
- Additional formats supported by the backend.

Additional filters

- Team.
- Series.
- Date.
- Venue.
- Search by match or team.

Use clean horizontal tabs with green active indicators.

Display reusable match cards in a responsive grid.

Desktop: two or three cards per row depending on available space.

Tablet: two cards per row.

Mobile: one card per row.

Support:

- Pagination.
- Loading skeletons.
- Empty states.
- Error handling.
- Live score updates.
- URL-based filter state.
- Bookmarking for authenticated fans.

---

15. MATCH DETAILS — CORE CRICKET EXPERIENCE

Base route: /matches/:matchId

This page must closely resemble professional match centres on ESPNcricinfo and Cricbuzz.

Use a persistent MatchLayout with nested routes.

Required match sub-routes

1. Overview — /matches/:matchId/overview
2. Live Score — /matches/:matchId/live
3. Scorecard — /matches/:matchId/scorecard
4. Commentary — /matches/:matchId/commentary
5. Squads — /matches/:matchId/squads
6. Highlights — /matches/:matchId/highlights
7. Stats — /matches/:matchId/stats
8. Prediction — /matches/:matchId/prediction

Do not omit any of these eight tabs.

15.1 Persistent match header

Display:

- Match status.
- Match title.
- Match format.
- Match number.
- Series.
- Venue.
- Date and time.
- Team flags.
- Team names.
- Scores.
- Overs.
- Toss information.
- Current match situation.
- Bookmark action.
- Follow match action.

For a limited-overs chase, display:

- Target.
- Current run rate.
- Required run rate.
- Remaining runs.
- Remaining balls.
- Remaining wickets.

15.2 Example scoreboard

LIVE · 2nd T20I · Mumbai

Australia — 192/6 (20.0)

India — 186/4 (18.2)

India need 7 runs from 10 balls.

CRR: 10.15

RRR: 4.20

Target: 193

Innings: 2nd

Use bold tabular numbers and a subtle green match situation strip.

15.3 Match navigation

Overview | Live Score | Scorecard | Commentary | Squads | Highlights | Stats | Prediction

Use a single horizontal navigation strip on desktop.

On mobile, allow horizontal scrolling.

Use a green underline for the active route.

Do not reload the entire match page when switching tabs.

---

16. LIVE SCORE PAGE

Route: /matches/:matchId/live

This is the most important public-facing screen.

Desktop layout

Main content:

- Match scoreboard.
- Current batters.
- Current bowler.
- Recent balls.
- Ball-by-ball commentary.

Right sidebar:

- Match situation.
- Current partnership.
- Last wicket.
- Match information.
- Live prediction.
- Match highlights.
- Relevant statistics.

16.1 Current batters

Create a compact professional batting table.

Batter| R| B| 4s| 6s| SR
V. Kohli*| 72| 46| 6| 3| 156.52
H. Pandya| 28| 16| 2| 2| 175.00

Highlight the current striker using a subtle green surface and asterisk or bat icon.

16.2 Current bowler

Bowler| O| M| R| W| ECO
M. Starc| 3.2| 0| 32| 1| 9.60

Highlight the active bowler.

Display current partnership and last wicket information nearby.

16.3 Recent balls

The Recent Balls component must appear immediately below the current bowler section.

Use compact circular ball indicators.

Example:

Previous Over: 1 · 0 · 4 · 6 · 1 · W

Current Over: 1 · 2

Ball colours:

- Dot ball: gray.
- Normal runs: neutral.
- Four: blue.
- Six: green.
- Wicket: red.
- Wide: amber.
- No-ball: amber.
- Bye and leg-bye: distinct readable labels.

Separate overs visually.

Display accessible text labels.

Never calculate overs as decimal numbers.

Wides and no-balls must not incorrectly increment the legal ball count.

---

17. BALL-BY-BALL LIVE COMMENTARY

Display commentary immediately below Recent Balls.

Use a compact editorial design similar to ESPNcricinfo.

Each commentary entry must contain:

- Over and ball number.
- Delivery outcome.
- Commentary description.
- Optional score update.
- Optional timestamp.

Required presentation:

18.2

2 RUNS

Kohli plays towards deep mid-wicket and completes two runs.

---

18.1

1 RUN

Starc to Pandya, driven towards long-off for a single.

---

17.6

WICKET

A breakthrough for Australia! The batter is caught at long-on.

---

17.4

SIX

A powerful strike over the long-on boundary.

Commentary styling

- Bold over number on the left.
- Outcome label with appropriate emphasis.
- Readable commentary description.
- Subtle row dividers.
- Red emphasis for wickets.
- Blue emphasis for fours.
- Green emphasis for sixes.
- Restrained milestone highlights.

Show newest deliveries first.

Group commentary by innings and over.

At the end of each over, display:

- Over number.
- Runs scored.
- Wickets lost.
- Current score.
- Current run rate.
- Required run rate where applicable.

Maintain the user's reading position during real-time updates.

If the user is reading historical commentary, display a New Updates control.

Do not force the page to scroll after every delivery.

---

18. REAL-TIME OVER PREDICTION SYSTEM

The prediction system must be deeply integrated into the live match experience.

Whenever an eligible new over is about to begin, display a prediction opportunity.

18.1 Prediction placement

Display:

- Inline prediction card within live commentary.
- Small non-blocking prediction popup.
- Active prediction card in the match sidebar.
- Dedicated Prediction tab.

All placements must share the same authoritative prediction state.

Do not create independent duplicate prediction submissions.

18.2 Prediction card

Use:

- White background.
- Subtle amber border.
- Light amber header.
- Target icon.
- Prediction countdown.
- Reward points.
- Radio-style selectable answers.
- Green Submit Prediction button.

Example:

PREDICT THE NEXT OVER

India vs Australia — Over 19

How many runs will India score in the next over?

Options:

- 0–5 runs.
- 6–10 runs.
- 11–15 runs.
- 16+ runs.

Correct prediction reward: +10 points.

Button: Submit Prediction.

18.3 Prediction lifecycle

Prediction opens → Fan selects answer → Submission accepted → Prediction closes → Over is simulated → Result evaluated → Points awarded → Leaderboard updated.

Display states for:

- Open.
- Submitted.
- Locked.
- Waiting for Result.
- Correct.
- Incorrect.
- Cancelled.

18.4 Prediction types

Support backend-configured prediction questions such as:

- Runs in the next over.
- Wicket in the next over.
- Six in the next over.
- Match winner.
- Final innings score.

18.5 Authentication

Guests may view available prediction questions where permitted.

Display:

Sign in to make predictions and earn leaderboard points.

Only authenticated fans may submit predictions.

18.6 Backend authority

The backend must control:

- Opening time.
- Closing time.
- Prediction eligibility.
- Submission acceptance.
- Correct result.
- Points awarded.
- Leaderboard ranking.

Do not award points locally.

Coordinate prediction windows with simulation speed so users have a meaningful opportunity to participate.

Use virtual points only.

Do not introduce monetary wagering or betting functionality.

---

19. COMPLETE MATCH SUB-PAGES

19.1 Overview

Display:

- Match summary.
- Team scores.
- Match situation.
- Venue.
- Toss.
- Match date.
- Key performers.
- Recent events.
- Match result.
- Player of the Match where available.

For upcoming matches, display fixtures, squads, countdown, and match information.

19.2 Scorecard

Create professional expandable innings scorecards.

Batting columns:

- Batter.
- Dismissal.
- Runs.
- Balls.
- Fours.
- Sixes.
- Strike Rate.

Include:

- Extras.
- Total.
- Yet to bat.
- Did not bat.
- Fall of wickets.
- Partnerships where available.

Bowling columns:

- Bowler.
- Overs.
- Maidens.
- Runs.
- Wickets.
- Economy.
- Wides and no-balls where available.

Support multi-innings formats.

19.3 Commentary

Provide complete commentary history.

Include:

- Innings selector.
- All deliveries.
- Boundaries filter.
- Wickets filter.
- Milestones filter.
- Over summaries.
- Prediction events.
- Historical pagination.
- Real-time updates.

Reuse the Live Score commentary components.

19.4 Squads

Display both participating teams.

Include:

- Player photo.
- Player name.
- Playing role.
- Captain indicator.
- Wicketkeeper indicator.
- Playing XI status.
- Batting style.
- Bowling style.

Separate Playing XI from remaining squad members.

19.5 Highlights

Create an event-based highlights timeline.

Include:

- Boundaries.
- Sixes.
- Wickets.
- Half-centuries.
- Centuries.
- Important partnerships.
- Innings completion.
- Match completion.

Do not fabricate video highlights.

19.6 Statistics

Use professional Recharts visualizations.

Include:

- Innings progression.
- Runs per over.
- Run-rate comparison.
- Required run-rate progression.
- Partnership statistics.
- Boundary distribution.
- Wicket distribution.
- Top run scorers.
- Top wicket takers.
- Match phase comparison.

Use format-appropriate statistics for T20, ODI, and Test matches.

19.7 Prediction

Display:

- Active prediction.
- Upcoming predictions.
- Submitted predictions.
- Prediction results.
- Points earned.
- Match-specific prediction history.
- Match leaderboard.

---

20. FAN DASHBOARD

Base route: /fan

Default route: /fan/dashboard

Create a dedicated personalized dashboard.

It must look clean, attractive, modern, and cricket-oriented.

Do not reuse the admin dashboard without meaningful visual changes.

20.1 Layout

- Global single-row navbar.
- White left sidebar.
- Light gray main workspace.
- White information cards.
- Emerald-green active navigation.
- Responsive collapsible sidebar.

Sidebar width: approximately 220–240px.

20.2 Sidebar navigation

- Overview.
- My Profile.
- Favourite Teams.
- Favourite Players.
- Following Matches.
- Saved Matches.
- My Predictions.
- Leaderboard.
- My Chats.
- Notifications.
- Settings.

20.3 Welcome section

Create a compact dark emerald-green welcome card.

Heading:

Welcome back, {userName}!

Description:

Your cricket journey, all in one place.

Include subtle cricket-themed imagery or decorative graphics.

Do not create an oversized dashboard hero.

20.4 Dashboard KPI cards

Display:

- Prediction Points.
- Global Rank.
- Prediction Accuracy.
- Saved Matches.

Example:

- Prediction Points: 1,240.
- Global Rank: #24.
- Prediction Accuracy: 72%.
- Saved Matches: 8.

These are design fixtures, not production values.

20.5 Main dashboard sections

Include:

- Favourite Teams.
- Favourite Players.
- Following Matches.
- Saved Matches.
- Active Predictions.
- Recent Prediction History.
- Prediction Performance.
- Weekly Points Progression.
- Recent Notifications.
- Upcoming Favourite Team Fixtures.

Use the same match card components as public pages.

20.6 Profile management

Allow fans to manage:

- Profile avatar.
- Full name.
- Email where editable.
- Username.
- Bio.
- Favourite cricket team.
- Account preferences.

Include validation, save states, and error handling.

20.7 Favourite teams and players

Provide searchable selection interfaces.

Support:

- Follow.
- Unfollow.
- View team profile.
- View player profile.
- Upcoming match information.
- Recent performance where available.

20.8 Following and saved matches

Display:

- Live matches.
- Upcoming matches.
- Completed matches.
- Match status.
- Score.
- Follow state.
- Bookmark state.
- Notification preferences.

Support removal and navigation to match details.

20.9 Prediction history

Display a professional table.

Columns:

- Match.
- Prediction.
- Selected Answer.
- Actual Result.
- Status.
- Points Earned.
- Date.

20.10 Notifications and settings

Support:

- Match start notifications.
- Match result notifications.
- Favourite team updates.
- Prediction results.
- Leaderboard updates.
- Read and unread states.
- Mark all as read.
- Notification preferences.
- Theme preference.
- Password change.
- Privacy preferences.
- Logout.

Expose only supported backend operations.

---

21. LEADERBOARD PAGE

Route: /leaderboard

Create an attractive professional cricket prediction leaderboard.

Heading:

Prediction Leaderboard

Description:

Predict. Compete. Climb the rankings.

21.1 Filters

- All Time.
- This Week.
- This Month.
- This Match.

Provide a match selector where appropriate.

21.2 Top three podium

Display:

- Second place on the left.
- First place in the centre.
- Third place on the right.

Use restrained gold, silver, and bronze accents.

Each podium entry contains:

- Avatar.
- Username.
- Rank.
- Total points.

21.3 Ranking table

Columns:

- Rank.
- Fan.
- Total Points.
- Correct Predictions.
- Accuracy.
- Rank Movement.

Highlight the current authenticated user's row with a subtle green background.

Provide a separate Your Ranking section if the user is outside the visible ranking range.

Update rankings through confirmed backend events.

---

22. REAL-TIME FAN CHAT

Routes:

- /chat
- /chat/:matchId

Create a professional cricket community chat interface.

Desktop layout

Left panel:

- Match chat rooms.
- Live matches.
- General cricket discussion.
- Search rooms.
- Unread indicators.

Centre panel:

- Room header.
- Match name.
- Online users where available.
- Message history.
- Message input.
- Emoji picker.
- Send button.

Optional right panel:

- Current match score.
- Match information.
- Community guidelines.

Chat message design

Display:

- User avatar.
- Username.
- Message.
- Timestamp.
- Reactions.
- Report action.

Support:

- Real-time messaging.
- Room subscriptions.
- Historical messages.
- Reconnection.
- Message deduplication.
- Unread indicators.
- Emoji reactions.
- Reporting.
- Moderation restrictions.
- Rate-limit feedback.

Render user messages safely.

Do not expose raw HTML injection.

Require authentication for participation.

---

23. CRICKET NEWS AND EDITORIAL EXPERIENCE

Routes:

- /news
- /news/:articleId

The news experience should strongly resemble ESPNcricinfo's editorial presentation.

News homepage

Include:

- Featured article.
- Top Stories.
- Latest News.
- Match Reports.
- Cricket Analysis.
- Team News.
- Player Updates.

Category filters:

- All News.
- International.
- T20.
- ODI.
- Test.
- Match Reports.

Featured article

Display:

- Large cricket photograph.
- Category.
- Headline.
- Short description.
- Author.
- Publication date.
- Reading time where available.

Secondary articles

Display compact horizontal cards with:

- Thumbnail.
- Headline.
- Category.
- Publication date.

Article details

Display:

- Article headline.
- Description.
- Author.
- Publication date.
- Cover image.
- Article content.
- Related articles.
- Related matches.

Use original or authorized editorial content.

Clearly identify simulated match reports.

---

24. ADMIN DASHBOARD — PROFESSIONAL CRICKET OPERATIONS CENTRE

Base route: /admin

Default route: /admin/dashboard

Create a dedicated administrative operations interface.

The admin dashboard must be visually distinct from the fan dashboard.

Use a professional enterprise-style design with compact cricket-specific workflows.

24.1 Admin design system

- Dark navy sidebar: #0F172A.
- Light gray workspace.
- White cards.
- Emerald-green primary actions.
- Compact data tables.
- Professional charts.
- Clear status indicators.
- Consistent spacing.

Sidebar width: approximately 240–260px.

Collapsed width: approximately 64–72px.

24.2 Admin header

Use one horizontal header containing:

- Krikbuzz Live logo.
- Current page title or breadcrumb.
- View Website action.
- Theme toggle.
- Notifications.
- ADMIN badge.
- User avatar.
- Profile dropdown.

Do not create multiple stacked admin navigation bars.

24.3 Admin sidebar

OVERVIEW

- Dashboard.

CRICKET MANAGEMENT

- Matches.
- Live Simulation.
- Teams.
- Players.

FAN MANAGEMENT

- Users.
- Predictions.
- Leaderboard.
- Moderation.

CONTENT MANAGEMENT

- News.

SYSTEM

- Analytics.
- Activity Logs.
- Settings.

Use consistent Lucide icons.

24.4 Admin overview

Heading:

Dashboard

Description:

Monitor and manage cricket operations.

KPI cards:

- Total Matches.
- Live Matches.
- Upcoming Matches.
- Completed Matches.
- Registered Users.
- Active Predictions.
- Total Teams.
- Total Players.

Main sections:

- Recent Matches.
- Running Simulations.
- Match Status Distribution.
- Platform Activity.
- Prediction Participation.
- Recent Users.
- Recent Administrative Actions.
- Pending Moderation Reports.
- System Health where available.

Quick actions:

- Create Match.
- Add Team.
- Add Player.
- Open Live Simulation.
- Review Reports.
- Create News Article.

Use real backend metrics.

Do not fabricate percentage changes or system health values.

---

25. ADMIN MATCH MANAGEMENT

Route: /admin/matches

Create a searchable and filterable match management table.

Columns:

- Match ID.
- Match.
- Format.
- Venue.
- Scheduled Date.
- Status.
- Simulation Status.
- Actions.

Filters:

- Search.
- Match status.
- Match format.
- Team.
- Date range.

Actions:

- Create Match.
- View Match.
- Edit Match.
- Configure Playing XI.
- Configure Toss.
- Start Match.
- Open Simulation.
- View Result.
- Cancel Match.
- Delete Match where permitted.

Use action dropdowns to keep table rows compact.

Display actions according to the match lifecycle.

Use confirmation dialogs for destructive operations.

---

26. MATCH CREATION WIZARD

Route: /admin/matches/create

Create a five-step wizard.

Step 1: Match Details.

Step 2: Team Selection.

Step 3: Playing XI.

Step 4: Toss Configuration.

Step 5: Review and Confirm.

Match details

- Match title.
- Format.
- Series.
- Venue.
- Scheduled date.
- Scheduled time.
- Overs per innings.
- Supported match configuration.

Team selection

- Team A.
- Team B.
- Team logos.
- Available squad members.

Prevent selecting the same team twice.

Playing XI

- Select eligible players.
- Display selected player count.
- Configure captain.
- Configure wicketkeeper.
- Prevent duplicate selections.

Validate according to backend cricket rules.

Toss configuration

- Toss winner.
- Bat or bowl decision.
- Automatic toss where supported.

Review

Display all configuration details before confirmation.

Adapt the wizard to the actual backend lifecycle if playing XI or toss must be configured after match creation.

---

27. ADMIN LIVE SIMULATION CONTROL CENTRE

Route: /admin/simulation/:matchId

This is the most important administrative screen.

Create a professional cricket simulation control room.

27.1 Scoreboard header

Use a dark navy scoreboard surface.

Display:

- Match name.
- Format.
- Current innings.
- Current score.
- Current over.
- Target.
- Remaining runs.
- Remaining balls.
- Simulation status.
- WebSocket connection status.

27.2 Desktop layout

Left panel:

- Current match state.
- Batting team.
- Bowling team.
- Striker.
- Non-striker.
- Current bowler.
- Partnership.
- Remaining deliveries.

Centre panel:

- Simulation controls.
- Speed controls.
- Next ball action.
- Innings management.
- Match lifecycle management.
- Prediction management.

Right panel:

- Recent deliveries.
- Live commentary.
- Simulation event logs.
- Operational alerts.

27.3 Simulation controls

Provide:

- Start Match.
- Start Simulation.
- Pause Simulation.
- Resume Simulation.
- Simulate Next Ball.
- Change Simulation Speed.
- Start Next Innings.
- Finalize Match Result.

Suggested speed options:

1x | 2x | 5x | 10x

Use actual backend-supported values.

27.4 Simulation states

Display:

- Not Started.
- Running.
- Paused.
- Innings Break.
- Completed.
- Error.

Disable invalid actions.

Prevent duplicate requests.

Display loading and confirmation states.

27.5 Recent deliveries

Reuse the public Recent Balls component.

Display current and previous overs.

27.6 Prediction management

Display:

- Current question.
- Prediction status.
- Submission deadline.
- Participant count.
- Reward points.
- Evaluation status.

Allow only authorized backend-supported operations.

Do not permit arbitrary manipulation of correct outcomes.

27.7 Real-time event log

Display operational events such as:

- Match started.
- Simulation paused.
- Simulation resumed.
- Ball completed.
- Wicket.
- Over completed.
- Prediction opened.
- Prediction locked.
- Prediction evaluated.
- Innings completed.
- Match completed.

Use actual backend event names.

Include timestamps, descriptions, status, filtering, and auto-scroll controls.

The backend must remain authoritative for all simulation logic.

Do not create a second cricket simulation engine in the frontend.

---

28. ADMIN TEAM AND PLAYER MANAGEMENT

Teams

Route: /admin/teams

Provide:

- Team table or compact card grid.
- Search.
- Create Team.
- Edit Team.
- View Team.
- Manage Squad.
- Deactivate or delete where permitted.

Display:

- Team logo.
- Team name.
- Short name.
- Country or region.
- Squad size.
- Team status.

Players

Route: /admin/players

Provide:

- Search.
- Team filter.
- Role filter.
- Status filter.
- Pagination.

Columns:

- Player.
- Team.
- Role.
- Batting Style.
- Bowling Style.
- Status.
- Actions.

Support:

- Add Player.
- Edit Player.
- View Player.
- Assign Team.
- Remove or deactivate where permitted.

Use validated forms and reusable selectors.

---

29. ADMIN USER MANAGEMENT

Route: /admin/users

Create a professional data table.

Columns:

- Avatar.
- Full Name.
- Email.
- Role.
- Account Status.
- Registration Date.
- Prediction Points.
- Actions.

Filters:

- Search.
- Role.
- Status.
- Registration date.

Actions:

- View User.
- Suspend User.
- Restore User.
- Mute Chat.
- Unmute Chat.
- View Reports.
- View Activity.

Role modification must follow explicit backend authorization.

Use confirmation dialogs and audit logging for sensitive operations.

---

30. ADMIN PREDICTIONS, LEADERBOARD AND MODERATION

Prediction management

Route: /admin/predictions

Display:

- Match.
- Question.
- Prediction Type.
- Over Number.
- Opening Time.
- Closing Time.
- Participants.
- Status.
- Correct Outcome.
- Reward Points.

Leaderboard management

Route: /admin/leaderboard

Display:

- User.
- Rank.
- Total Points.
- Correct Predictions.
- Accuracy.
- Reward History.

Provide point transaction audit views.

Do not permit arbitrary point modifications without an authorized audited correction mechanism.

Moderation

Route: /admin/moderation

Display:

- Reported Message.
- Reported User.
- Match Room.
- Report Reason.
- Timestamp.
- Moderation Status.

Actions:

- Review.
- Dismiss Report.
- Remove Message.
- Warn User where supported.
- Mute User.
- Suspend User.

Maintain moderation history.

---

31. ADMIN NEWS, ANALYTICS AND ACTIVITY LOGS

News management

Route: /admin/news

Support:

- Create Article.
- Edit Article.
- Save Draft.
- Publish.
- Unpublish.
- Delete where permitted.

Fields:

- Title.
- Slug.
- Summary.
- Content.
- Cover Image.
- Category.
- Author.
- Related Match.
- Publication Status.

Analytics

Route: /admin/analytics

Display:

- Matches by format.
- Matches by status.
- Registered users.
- Active fans.
- Prediction participation.
- Prediction accuracy.
- Chat activity.
- Favourite teams.
- Popular matches.
- Supported system metrics.

Use readable charts and date filters.

Activity logs

Route: /admin/activity-logs

Columns:

- Timestamp.
- Actor.
- Action.
- Resource.
- Description.
- Status.

Support:

- Search.
- Action filter.
- User filter.
- Date range.
- Pagination.

Never expose secrets, tokens, or credentials.

---

32. ASK AI — GLOBAL CRICKET ASSISTANT

Create a floating Ask AI assistant.

Position it at the bottom-right corner of public and fan-facing pages.

The appearance should match the supplied reference images.

Floating button

- Dark emerald-green background.
- White Sparkles icon.
- White Ask AI text.
- Compact rounded shape.
- Subtle shadow.

Do not overlap important page controls.

On mobile, position it above bottom navigation.

AI chat panel

Desktop dimensions:

- Width: approximately 380–420px.
- Height: approximately 500–600px.

Mobile:

- Full-screen or near-full-screen accessible panel.

Header:

- Krikbuzz AI.
- Your personal cricket assistant.
- Minimize.
- Close.

Chat body:

- Welcome message.
- User messages.
- AI responses.
- Suggested questions.
- Loading indicator.
- Error and retry states.

Suggested questions:

- What does India need to win?
- Who is the top scorer?
- Explain the current match situation.
- Summarize the last over.
- How is required run rate calculated?
- Explain the latest wicket.

When opened from a match page, provide relevant match context to the AI backend.

Do not fabricate live match information.

Never expose AI provider credentials in frontend code.

If AI integration is unavailable, display a truthful unavailable state.

---

33. AUTHENTICATION UI

Routes:

- /login
- /register
- /forgot-password
- /reset-password

Create clean cricket-themed authentication pages.

Desktop:

- Cricket photography or branded visual on the left.
- Compact authentication form on the right.

Mobile:

- Single-column responsive form.

Login fields:

- Email.
- Password.
- Remember me where supported.
- Forgot password.
- Sign In.

Registration fields:

- Full name.
- Email.
- Password.
- Confirm password.
- Terms acceptance where required.

Include:

- Password visibility toggle.
- Inline validation.
- Loading states.
- Clear errors.
- Accessible labels.
- Redirect to intended page after authentication.

Public registration must create FAN accounts.

Never provide a public Admin registration option.

---

34. RESPONSIVE UI/UX — NON-NEGOTIABLE

Design responsive layouts intentionally rather than shrinking desktop components.

Test at:

- 320px.
- 360px.
- 390px.
- 480px.
- 768px.
- 1024px.
- 1280px.
- 1440px.
- 1920px.

Desktop

- Single-row navbar.
- Four or five visible score carousel cards.
- Wide cricket hero carousel.
- Three-column homepage.
- Multi-column match cards.
- Persistent match navigation.
- Full dashboard sidebars.
- Multi-panel simulation centre.

Tablet

- Compact single-row navbar.
- Collapsible navigation.
- Two or three visible carousel cards.
- Responsive hero banner.
- Two-column match grids.
- Collapsible dashboard sidebars.
- Responsive tables.

Mobile

- Single-row compact navbar.
- Hamburger drawer.
- Swipeable score carousel.
- Responsive hero carousel.
- Single-column match cards.
- Horizontally scrollable match tabs.
- Compact scoreboard.
- Readable batting and bowling tables.
- Recent Balls immediately below the current bowler.
- Inline prediction cards.
- Mobile-friendly chat.
- Accessible dialogs.
- Optional fan bottom navigation.
- Floating Ask AI button.

Do not allow unintended horizontal page overflow.

Use component-specific horizontal scrolling for tables, carousels, and match tabs.

Interactive touch targets should be approximately 44px where practical.

Ensure mobile forms are easy to use.

Do not hide essential cricket information merely to fit smaller screens.

---

35. LIGHT AND DARK MODE

Implement complete theme support across every page.

Include:

- Navbar.
- Homepage.
- Carousels.
- Match cards.
- Scoreboards.
- Commentary.
- Predictions.
- News.
- Fan dashboard.
- Admin dashboard.
- Leaderboard.
- Chat.
- Ask AI.
- Authentication.
- Tables.
- Charts.
- Dialogs.
- Dropdowns.
- Toasts.

Requirements:

- Centralized theme tokens.
- Respect system preference initially.
- Persist user preference.
- Prevent initial theme flashing.
- Maintain readable contrast.
- Use appropriate logo variants.
- Ensure charts remain readable.

Do not implement dark mode as simple colour inversion.

---

36. COMPLETE ROUTE ARCHITECTURE

Public routes

- /
- /matches
- /matches/:matchId/overview
- /matches/:matchId/live
- /matches/:matchId/scorecard
- /matches/:matchId/commentary
- /matches/:matchId/squads
- /matches/:matchId/highlights
- /matches/:matchId/stats
- /matches/:matchId/prediction
- /news
- /news/:articleId
- /teams/:teamId
- /players/:playerId
- /login
- /register
- /forgot-password
- /reset-password

Fan routes

- /leaderboard
- /chat
- /chat/:matchId
- /fan/dashboard
- /fan/profile
- /fan/favourite-teams
- /fan/favourite-players
- /fan/following-matches
- /fan/bookmarks
- /fan/predictions
- /fan/notifications
- /fan/settings

Admin routes

- /admin/dashboard
- /admin/matches
- /admin/matches/create
- /admin/matches/:matchId/edit
- /admin/simulation
- /admin/simulation/:matchId
- /admin/teams
- /admin/players
- /admin/users
- /admin/predictions
- /admin/leaderboard
- /admin/moderation
- /admin/news
- /admin/analytics
- /admin/activity-logs
- /admin/settings

System routes

- /403
- /404

Use nested layouts and protected routes.

Support direct URL navigation.

Do not create dead navigation links.

---

37. REUSABLE COMPONENT ARCHITECTURE

Build reusable components rather than duplicating UI.

Layout components

- Navbar
- MobileNavbar
- MobileNavigationDrawer
- MobileBottomNavigation
- Footer
- PublicLayout
- MatchLayout
- FanLayout
- AdminLayout
- AuthLayout
- FanSidebar
- AdminSidebar
- ProfileDropdown
- ThemeToggle
- Breadcrumbs

Homepage components

- MatchScoreCarousel
- CompactMatchCard
- HeroCarousel
- HeroSlide
- CarouselControls
- QuickLinks
- PopularTeams
- FeaturedNews
- TrendingMatches
- LeaderboardPreview

Cricket components

- MatchCard
- MatchGrid
- MatchFilters
- MatchStatusBadge
- LiveBadge
- TeamLogo
- ScoreDisplay
- MatchScoreboard
- MatchTabs
- CurrentBatters
- CurrentBowler
- RecentBalls
- BallIndicator
- PartnershipCard
- MatchSituation
- BattingScorecard
- BowlingScorecard
- InningsAccordion
- FallOfWickets
- CommentaryFeed
- CommentaryItem
- OverSummary
- SquadCard
- PlayerCard
- HighlightTimeline
- MatchStatistics

Fan components

- FanWelcomeCard
- FanStatCard
- FavouriteTeamCard
- FavouritePlayerCard
- BookmarkButton
- FollowMatchButton
- PredictionCard
- PredictionPopup
- PredictionCountdown
- PredictionResult
- PredictionHistory
- LeaderboardPodium
- LeaderboardTable
- NotificationDropdown

Chat components

- ChatRoomList
- ChatHeader
- ChatMessage
- ChatMessageList
- ChatInput
- EmojiPicker
- ReportMessageDialog

Admin components

- AdminStatCard
- DataTable
- MatchCreationWizard
- TeamSelector
- PlayingXISelector
- TossConfiguration
- SimulationControls
- SimulationSpeedSelector
- SimulationStatus
- SimulationEventLog
- AdminPredictionPanel
- ModerationQueue
- AuditLogTable

News components

- FeaturedArticle
- NewsCard
- NewsCategoryTabs
- ArticleEditor
- RelatedArticles

AI components

- AskAIButton
- AIChatPanel
- AIMessage
- AISuggestedQuestions
- AIChatInput

Common components

- LoadingSkeleton
- EmptyState
- ErrorState
- RetryButton
- ConfirmDialog
- SearchInput
- Pagination
- ProtectedRoute
- RoleGuard
- ConnectionStatus
- PageHeader
- StatusBadge

Maintain consistent design across all reusable components.

---

38. FRONTEND PROJECT STRUCTURE

Use a scalable feature-based architecture.

client/
├── public/
│   ├── logos/
│   ├── images/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── router.tsx
│   │   └── providers.tsx
│   ├── assets/
│   ├── components/
│   │   ├── ui/
│   │   ├── common/
│   │   ├── layout/
│   │   ├── carousel/
│   │   └── cricket/
│   ├── layouts/
│   ├── features/
│   │   ├── auth/
│   │   ├── homepage/
│   │   ├── matches/
│   │   ├── scorecard/
│   │   ├── commentary/
│   │   ├── squads/
│   │   ├── highlights/
│   │   ├── statistics/
│   │   ├── predictions/
│   │   ├── leaderboard/
│   │   ├── chat/
│   │   ├── fan/
│   │   ├── teams/
│   │   ├── players/
│   │   ├── admin/
│   │   ├── news/
│   │   ├── notifications/
│   │   └── ai/
│   ├── pages/
│   ├── services/
│   │   ├── api/
│   │   └── websocket/
│   ├── hooks/
│   ├── stores/
│   ├── types/
│   ├── constants/
│   ├── utils/
│   ├── config/
│   ├── styles/
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── package.json
├── tsconfig.json
└── vite.config.ts

Within larger features, organize components, hooks, services, schemas, types, and utilities.

Preserve existing repository conventions where appropriate.

---

39. REST API INTEGRATION

Create a centralized Axios client.

Include:

- Environment-based API URL.
- Request interceptors.
- Response interceptors.
- Authentication handling.
- Token refresh according to backend contract.
- Standardized errors.
- Request cancellation.

Use TanStack Query for server-state management.

Use query caching for:

- Matches.
- Match details.
- Scorecards.
- Commentary.
- Teams.
- Players.
- Fan profile.
- Bookmarks.
- Predictions.
- Leaderboard.
- News.
- Administrative data.

Use mutations for create, update, delete, follow, bookmark, prediction submission, and simulation actions.

Update or invalidate relevant caches after successful mutations.

Do not invent incompatible API endpoints.

If an endpoint is missing, document the backend dependency.

Do not present mock functionality as completed production integration.

---

40. WEBSOCKET AND REAL-TIME ARCHITECTURE

Create one centralized WebSocket connection manager.

Support:

- Connection establishment.
- Authentication.
- Match subscriptions.
- Match unsubscriptions.
- Chat room subscriptions.
- Prediction events.
- Leaderboard updates.
- Notifications.
- Simulation events.
- Reconnection.
- Listener cleanup.

Real-time updates must include:

- Match scores.
- Overs.
- Current batters.
- Current bowler.
- Recent deliveries.
- Commentary.
- Innings state.
- Match status.
- Prediction availability.
- Prediction results.
- Leaderboard points.
- Chat messages.

Update all relevant components consistently, including the homepage match carousel.

Implement:

- Event deduplication.
- Sequence handling where supported.
- Exponential reconnection backoff.
- REST resynchronization after reconnecting.
- Query cache updates.
- Connection status indicators.

Do not create separate WebSocket connections for every component.

---

41. STATE MANAGEMENT

Use TanStack Query for server state.

Use Zustand for lightweight global client state:

- Authentication context where appropriate.
- Theme.
- Sidebar state.
- AI panel state.
- Global UI preferences.
- Selected chat room where required.

Use local React state for:

- Form inputs.
- Dialog visibility.
- Temporary filters.
- Carousel interaction.
- Component-specific controls.

Avoid duplicating server state across multiple stores.

---

42. LOADING, ERROR AND EMPTY STATES

Every API-driven component must have appropriate states.

Loading

Use layout-matching skeletons for:

- Match carousel.
- Match cards.
- Scoreboard.
- Commentary.
- Tables.
- Dashboard cards.
- News.
- Leaderboard.

Empty

Examples:

- No live matches at the moment.
- No upcoming matches.
- No saved matches.
- No predictions available.
- No chat messages yet.
- No news articles found.

Provide relevant next actions.

Error

Display:

- Meaningful error message.
- Retry action.
- Connection status where relevant.
- Safe fallback.

Never expose raw backend stack traces.

---

43. SECURITY AND AUTHORIZATION

Implement:

- Protected routes.
- Role-based guards.
- Session restoration.
- Unauthorized response handling.
- Forbidden response handling.
- Secure logout.
- Input validation.
- Safe user-generated content rendering.
- Duplicate submission prevention.
- Prediction deadline enforcement feedback.
- Chat rate-limit feedback.
- Destructive action confirmations.

Follow the existing backend authentication strategy.

Never expose secrets in frontend code.

Backend authorization remains mandatory.

---

44. PERFORMANCE AND ACCESSIBILITY

Performance

- Route-based lazy loading.
- Optimized WebP or AVIF images.
- Responsive image sources.
- Lazy-load non-critical images.
- Preload the first hero image where appropriate.
- Avoid loading every carousel image eagerly.
- Efficient query caching.
- Avoid unnecessary polling.
- Avoid unnecessary re-renders.
- Paginate or virtualize large commentary histories.
- Paginate or virtualize chat histories.
- Debounce search inputs.
- Clean up subscriptions.

Accessibility

- Semantic HTML.
- Keyboard navigation.
- Accessible form labels.
- Visible focus indicators.
- Accessible dialogs.
- Appropriate ARIA attributes.
- Sufficient colour contrast.
- Reduced-motion support.
- Accessible carousel controls.
- Meaningful icon labels.
- Image text alternatives.
- Non-intrusive live update announcements.

Do not communicate cricket outcomes using colour alone.

Target WCAG 2.2 AA accessibility where practical.

---

45. IMPLEMENTATION STRATEGY

Implement systematically.

Phase 1 — Repository analysis and requirement traceability.

Phase 2 — Frontend foundation and architecture.

Phase 3 — Design tokens, branding, typography, and themes.

Phase 4 — Single-row navbar and responsive layouts.

Phase 5 — Match score carousel and hero banner carousel.

Phase 6 — Homepage and cricket editorial layout.

Phase 7 — Match listing and reusable match cards.

Phase 8 — Match details and nested routing.

Phase 9 — Live scoreboard, current players, and recent balls.

Phase 10 — Ball-by-ball commentary.

Phase 11 — Scorecard, squads, highlights, and statistics.

Phase 12 — Authentication and role-based navigation.

Phase 13 — Fan dashboard and personalization.

Phase 14 — Live predictions and leaderboard.

Phase 15 — Chat and notifications.

Phase 16 — Admin dashboard.

Phase 17 — Match creation and simulation controls.

Phase 18 — Team, player, and user management.

Phase 19 — Moderation, news, analytics, and activity logs.

Phase 20 — Ask AI assistant.

Phase 21 — REST and WebSocket integration verification.

Phase 22 — Responsive design verification.

Phase 23 — Accessibility and performance improvements.

Phase 24 — Testing, bug fixing, and documentation.

Do not stop after creating a homepage or static prototype.

Complete all required screens and supported workflows.

---

46. VISUAL VERIFICATION USING BROWSER SCREENSHOTS

After implementing each major page, run the application and inspect it in a browser.

Capture screenshots at representative desktop, tablet, and mobile viewport sizes.

Compare the screenshots against the supplied Krikbuzz Live reference images.

Verify:

- Navbar alignment.
- Single-row navigation.
- Logo dimensions.
- Colour consistency.
- Hero carousel dimensions.
- Match carousel card sizing.
- Match card information density.
- Three-column homepage proportions.
- Typography hierarchy.
- Card spacing.
- Sidebar dimensions.
- Commentary readability.
- Dashboard organization.
- Mobile responsiveness.
- Dark mode.

Fix visual inconsistencies before proceeding.

Do not assume that successful compilation means the UI is visually complete.

---

47. FUNCTIONAL TESTING

Verify the complete guest, fan, and admin workflows.

Guest

- Browse homepage.
- Navigate both carousels.
- Filter matches.
- Open live match.
- Navigate all eight match tabs.
- Read commentary.
- Read news.
- Toggle theme.
- Attempt protected actions.
- Sign in or register.

Fan

- Register and sign in.
- Verify authenticated FAN badge.
- Open fan dashboard.
- Edit profile.
- Follow teams.
- Follow players.
- Follow matches.
- Bookmark matches.
- Submit predictions.
- Receive prediction results.
- View updated leaderboard.
- Participate in chat.
- Manage notifications.
- Logout.

Admin

- Sign in.
- Verify authenticated ADMIN badge.
- Open admin dashboard.
- Create teams.
- Create players.
- Create matches.
- Configure Playing XI.
- Configure toss.
- Start simulation.
- Pause simulation.
- Resume simulation.
- Change simulation speed.
- Simulate next delivery.
- Verify public live score updates.
- Verify commentary updates.
- Verify prediction lifecycle.
- Complete match.
- Manage users.
- Moderate reported messages.
- Manage news.
- View analytics.
- View activity logs.

Technical verification

Run:

- TypeScript type checking.
- ESLint.
- Production build.
- Available automated tests.
- Browser-based UI verification.
- Responsive layout testing.
- Accessibility checks.

Resolve errors before declaring completion.

---

48. STRICT VISUAL ACCEPTANCE CRITERIA

The implementation is acceptable only when:

1. The application looks like a genuine professional cricket information platform.

2. The design is visually close to the supplied Krikbuzz Live reference images.

3. The information architecture strongly resembles ESPNcricinfo and Cricbuzz.

4. The selected Krikbuzz Live branding is preserved.

5. The navbar always remains in one horizontal row.

6. Public navigation links appear on the left.

7. Theme and authentication controls appear on the right.

8. No Guest role badge appears.

9. FAN and ADMIN badges appear only after authentication.

10. The homepage contains a horizontal match score carousel.

11. The homepage contains a cricket-themed hero banner carousel.

12. Both carousels support responsive navigation.

13. The homepage uses a professional three-column desktop layout.

14. Match cards strongly resemble professional cricket score cards.

15. Matches are categorized by format and status.

16. All eight match sub-routes are implemented.

17. Live scores update without refreshing the page.

18. Current batters and current bowler are clearly visible.

19. Recent Balls appears immediately below the current bowler.

20. Commentary uses over-number, outcome-label, and description formatting.

21. Live predictions are integrated into commentary before eligible overs.

22. Prediction rewards and leaderboard updates use authoritative backend events.

23. The fan dashboard provides complete personalization functionality.

24. The admin dashboard supports all previously agreed administrative workflows.

25. The simulation control centre is professional and functional.

26. The leaderboard includes rankings and a compact podium.

27. Chat supports real-time cricket discussions.

28. Ask AI appears at the bottom-right.

29. Cricket news follows a professional editorial design.

30. Light and dark themes are consistent.

31. Mobile layouts are intentionally designed.

32. No unintended horizontal overflow exists.

33. No broken routes or misleading non-functional buttons exist.

34. Existing backend business logic remains intact.

35. No mandatory or previously agreed requirement is omitted.

36. Production functionality is not falsely represented using mock data.

37. All completed integrations are verified.

---

49. FINAL DELIVERABLES

Deliver the complete production-quality frontend, including:

- React TypeScript application.
- Responsive design system.
- Brand assets.
- Single-row navbar.
- Match score carousel.
- Cricket-themed hero carousel.
- Professional homepage.
- Match listing.
- Match filtering.
- Match details.
- Live scoreboard.
- Ball-by-ball commentary.
- Scorecards.
- Squads.
- Highlights.
- Statistics.
- Live predictions.
- Fan dashboard.
- Favourite teams and players.
- Followed matches.
- Bookmarks.
- Profile management.
- Leaderboard.
- Real-time chat.
- Notifications.
- Admin dashboard.
- Match management.
- Match creation wizard.
- Simulation control centre.
- Team management.
- Player management.
- User management.
- Prediction administration.
- Moderation.
- News management.
- Analytics.
- Activity logs.
- Ask AI assistant.
- Authentication pages.
- Light and dark themes.
- REST integration.
- WebSocket integration.
- Responsive layouts.
- Environment configuration.
- Updated frontend documentation.

Update PROJECT_STATUS.md with actual implementation progress.

Create or update frontend_design.md with the implemented design system and responsive architecture.

Provide a final implementation report containing:

- Completed screens.
- Completed features.
- Verified REST integrations.
- Verified WebSocket integrations.
- Requirement traceability checklist.
- Visual verification results.
- Responsive testing results.
- Build status.
- Known limitations.
- Remaining backend dependencies.

---

50. FINAL EXECUTION INSTRUCTION

Build Krikbuzz Live as a professional, production-quality cricket information and fan engagement platform.

The visual design must be closely aligned with the supplied reference images and the established UI/UX patterns of ESPNcricinfo and Cricbuzz.

Prioritize:

- Visual accuracy.
- Professional cricket information presentation.
- Single-row navbar.
- Emerald-green branding.
- Match score carousel.
- Cricket-themed hero banner carousel.
- Compact match cards.
- Clean three-column homepage.
- Accurate live scores.
- Current players.
- Recent balls.
- Real-time commentary.
- Live over predictions.
- Fan engagement.
- Dedicated fan dashboard.
- Complete administrative workflows.
- Simulation control centre.
- Floating Ask AI assistant.
- Responsive mobile and desktop layouts.

Do not redesign the application into a generic SaaS website.

Do not introduce unnecessary visual complexity.

Do not omit any previously established requirement.

Do not remove working functionality.

Do not replace real workflows with static placeholders.

Do not declare completion without visual and functional verification.

Begin by analyzing the existing repository and constructing a complete requirement traceability checklist.

Then implement the entire frontend systematically, maintaining the finalized design direction throughout the application.