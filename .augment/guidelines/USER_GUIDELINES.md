## Goals - THESE ARE REQUIRED TO BE MET

- Create the site so that it is fully functional.
- The look and layout MUST remain consistent throughout the website.
- Keep it responsive, accessible (WCAG 2.1 AA-minded), and performant.
- Mobile first.
- Provide a clean structure for future content updates
- ADHERE TO ESTABLISHED SOFTWARE DESIGN PRINCIPLES FOR THE ENTIRE PROJECT (KISS, DRY, YAGNI, etc. Additional information in the next section.)

## Software Design Principles

### Separation of Concerns

- Frontend (UI) and Backend (API/Logic): Clearly distinguish between client-side rendering and server-side operations (API routes, server actions, data fetching).
- Data Layer: Centralize data fetching and state management logic, separating it from UI rendering.

### Modularity and Reusability

- Reusable Components: Create generic, reusable UI components and utility functions.
- API Route Design: Design API routes with clear, specific functionalities to avoid monolithic endpoints.
- Server Actions: Leverage server actions for direct server-side logic execution, promoting reusability of server-side functions.

### Scalability and Performance

- Data Fetching Strategy: Choose appropriate data fetching methods (SSR, SSG, ISR, client-side fetching) based on content and performance needs.
- Optimized Assets: Utilize Next.js's built-in image, font, and script optimizations.
- Database Optimization: Employ efficient database queries, indexing, and connection pooling, following the specifications and formatting mentioned in the official and most up-to-date documentation related to the technology being utilized. Use Context7 tools to aquire the correct documentation or go straight to the official website if needed.

### Maintainability and Readability

- Code Organization: Establish a consistent and logical directory structure for components, pages, API routes, and utilities.
- Naming Conventions: Follow clear and consistent naming conventions for files, variables, and functions.
- Error Handling: Implement robust error handling for both client-side and server-side operations.

### Security

- Environment Variables: Securely manage sensitive information (API keys, database credentials) using environment variables.
- Authentication and Authorization: Implement Clerk for authentication and develop authorization mechanisms for protected routes and data.
- Input Validation: Validate user input on both the client and server sides to prevent common vulnerabilities.

### TECH STACK for the project found in the "choco-instructions-sept3/nextjs" directory

- Next.js + Turboprop and Tailwind CSS
- Convex (dashboard)
- Clerk (auth and user management)
- Vercel  (deploy)
- Github (version control + deployment automation)
- Eventbrite API (ticket and event integration)
