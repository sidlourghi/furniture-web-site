Furniture E-Commerce Website — Agent Development Plan
0. PROJECT GOAL

Build a professional, modern furniture e-commerce website for a furniture company.

The website is primarily a product catalog and order-request platform.

Customers must be able to:

Browse furniture.
Search and filter products.
Open detailed product pages.
Select available variants/options.
Add products to a cart.
Review their order.
Enter their contact and delivery information.
Choose WhatsApp or Messenger as the communication channel.
Submit the order.
Be redirected to the company's WhatsApp or Messenger contact with the order information.
The company administrator reviews the order manually.
The company confirms the order with the customer.
The customer pays using the company's supported BaridiMob payment process.
The administrator confirms payment and processes the order.

The website must NOT pretend that payment has been completed when the customer has only submitted an order request.

1. DEVELOPMENT RULES

Before writing code:

Inspect the existing project.
Identify the framework, package manager, database, styling system and existing components.
Do NOT replace the existing architecture unnecessarily.
Reuse existing components when possible.
Do NOT delete working functionality without a reason.
Before making major architectural changes, explain the change.
Keep the application modular and maintainable.
Use TypeScript where applicable.
Use responsive design from the beginning.
Do not hardcode business data that should come from the database.
Do not expose secret API keys in frontend code.
Use environment variables for secrets and configuration.
Validate user input.
Handle loading, error and empty states.
After implementing an important feature, test it.
Use Playwright for important customer flows.
2. TECHNOLOGY

Preferred stack unless the existing project already uses another appropriate stack:

Next.js
React
TypeScript
Tailwind CSS
shadcn/ui where useful
PostgreSQL / Supabase for database
Git / GitHub
Playwright for browser testing

Use current official documentation when implementing libraries.

If Context7 is available, use it to retrieve current documentation before implementing unfamiliar or version-sensitive APIs.

3. DESIGN DIRECTION

The website is for a professional furniture company.

Design goals:

Premium
Modern
Clean
Trustworthy
Product-focused
Fast
Mobile-first
Easy to navigate
Strong product photography
Clear prices
Clear calls to action

Avoid:

Excessive animations
Clutter
Excessive gradients
Tiny text
Poor contrast
Generic template appearance
Unnecessary UI elements

The product must remain the visual focus.

If a Stitch design is provided, treat the Stitch design as the visual source of truth.

Do not redesign the interface unnecessarily.

Preserve:

Layout
Spacing
Typography hierarchy
Card proportions
Navigation structure
Button placement
Product image proportions
Mobile behavior
4. WEBSITE STRUCTURE

Create the following major pages.

Homepage

Include:

Header
Logo
Navigation
Search
Main hero section
Featured categories
Featured products
Promotions if available
Trust information
Contact/order CTA
Footer
Product listing

Example:

/products

Features:

Product grid
Search
Category filtering
Price filtering
Sorting
Pagination or infinite loading where appropriate
Responsive layout
Category pages

Example:

/category/sofas

Possible categories:

Sofas
Chairs
Tables
Beds
Wardrobes
Living room
Bedroom
Office
Dining room

Categories must be database-driven rather than hardcoded where practical.

5. PRODUCT PAGE

Example:

/products/[slug]

Each product page should support:

Product name
Product images
Image gallery
Price
Description
Category
Material
Dimensions
Available colors
Available variants
Stock/availability
Quantity selector
Add to cart
Buy/order CTA
WhatsApp order CTA
Related products

If a product has no stock, do not allow the customer to submit an order for it unless the business explicitly allows pre-orders.

6. PRODUCT DATA MODEL

Design the database so products can contain information such as:

Product
- id
- name
- slug
- description
- price
- old_price
- category_id
- sku
- stock
- status
- featured
- created_at
- updated_at

Product images:

ProductImage
- id
- product_id
- image_url
- alt_text
- sort_order

Variants:

ProductVariant
- id
- product_id
- name
- value
- additional_price
- stock

Examples:

Color → Beige
Color → Black
Color → Brown

Size → 180cm
Size → 220cm

Do not force every product to have the same variants.

7. CART

The cart must support:

Add product
Remove product
Change quantity
Variant selection
Price calculation
Subtotal
Delivery information
Order summary

Cart should persist appropriately.

For example:

Cart Item

Product
Variant
Quantity
Unit Price
Total Price

Always calculate totals safely on the server before creating a final order.

Never trust prices supplied by the browser.

8. ORDER SYSTEM

The website should create an order request.

Order states:

pending
contacted
confirmed
payment_pending
payment_received
processing
shipped
delivered
cancelled

Do NOT mark an order as:

payment_received

just because the customer clicked a payment button.

Payment must be confirmed by the administrator or by a verified payment system.

9. CUSTOMER INFORMATION

Before submitting an order request, collect the information needed by the company.

At minimum:

Full name
Phone number
Wilaya/city
Delivery address
Optional additional address information
Preferred communication method
Optional customer note

Validate phone numbers and required fields.

Do not collect unnecessary personal information.

10. WHATSAPP ORDER FLOW

WhatsApp is one of the primary purchasing channels.

When the customer clicks:

Order via WhatsApp

the website should create a structured order summary.

Example:

New Furniture Order

Order ID: #ORD-1042

Customer:
Name: Ahmed
Phone: 055XXXXXXXX

Delivery:
City: Constantine
Address: ...

Products:

1 × Modern Sofa
Color: Beige
Size: 220cm
Price: 85,000 DZD

Subtotal: 85,000 DZD
Delivery: To be confirmed
Total: 85,000 DZD

Preferred payment:
BaridiMob

Notes:
...

The website should generate a WhatsApp link containing the encoded order message.

IMPORTANT:

Properly URL-encode the message.
Never put sensitive secrets in the URL.
Use the company's configured WhatsApp number.
Do not expose private admin information.
The order should also be stored in the database before redirecting when possible.

Configuration should use environment variables or database settings.

Example:

WHATSAPP_BUSINESS_NUMBER

Do not hardcode the number throughout the application.

11. MESSENGER ORDER FLOW

Provide a second communication option:

Order via Messenger

The flow should:

Create/store the order request.
Show the order ID.
Redirect the customer to the company's Messenger destination where technically supported.
Clearly tell the customer to provide the generated order ID if the order information cannot automatically be transferred through Messenger.

Do NOT pretend that Messenger supports automatic pre-filled messages if the current platform/API does not support that behavior.

If automatic Messenger order transmission requires an official Meta API integration, implement it only after the required credentials and API configuration are available.

12. ORDER CONFIRMATION PAGE

After the customer submits an order:

Show:

Order received!

Order number:
#ORD-1042

We received your order request.

Our team will contact you through WhatsApp/Messenger to confirm:

- Product availability
- Delivery cost
- Final total
- Payment instructions
- Delivery time

Buttons:

Continue to WhatsApp
Contact us on Messenger
Back to Store

Do not say:

"Payment successful"

unless payment was actually verified.

13. BARIDIMOB PAYMENT FLOW

The initial implementation should support a manual BaridiMob payment workflow unless an official payment API/integration is available.

Expected flow:

Customer submits order
        ↓
Admin reviews order
        ↓
Admin confirms availability
        ↓
Admin provides payment instructions
        ↓
Customer pays through BaridiMob
        ↓
Customer sends payment proof/reference according to company procedure
        ↓
Admin verifies payment
        ↓
Order status = payment_received
        ↓
Order processing begins

The website may display:

BaridiMob payment instructions
Payment reference/order number
Payment status
Instructions for contacting the company

Do NOT claim automatic payment verification unless a real verified payment integration exists.

Payment credentials, account numbers and other sensitive financial configuration must be stored securely and must not be embedded into arbitrary frontend components.

14. ADMIN DASHBOARD

Create an admin area.

Required sections:

Dashboard
Products
Categories
Orders
Customers
Inventory
Settings

Orders should display:

Order ID
Customer
Phone
Products
Quantity
Total
City
Delivery address
Communication channel
Payment status
Order status
Created date

Admin actions:

Contact customer
Change order status
Confirm order
Cancel order
Mark payment received
Add internal note

Internal admin notes must never be visible to customers.

15. ADMIN AUTHENTICATION

Protect the admin dashboard.

Requirements:

Authentication
Authorization
Admin-only access
Secure sessions
Server-side authorization checks

Do NOT rely only on hiding admin buttons in the frontend.

A normal customer must not be able to access admin operations by manually changing a URL.

If Supabase is used, configure Row Level Security appropriately.

16. SEARCH

Implement product search.

Search should support:

Product name
Category
SKU where appropriate

Consider Arabic and French product names if the company uses both.

Do not assume all customer searches will use English.

17. SEO

Implement:

Page titles
Meta descriptions
Open Graph metadata
Product structured data where appropriate
Clean URLs
Product slugs
Sitemap
Robots configuration
Proper image alt text

Product pages should be indexable unless explicitly disabled.

18. PERFORMANCE

Furniture websites are image-heavy.

Optimize:

Product images
Lazy loading
Responsive image sizes
Modern image formats where supported
JavaScript bundle size
Database queries
Caching where appropriate

Do not load every product image at full resolution on the homepage.

19. MOBILE

Mobile is a first-class experience.

Test at minimum:

375px
390px
430px
768px
1024px
1440px

Check:

Navigation
Product cards
Product gallery
Cart
Forms
WhatsApp CTA
Messenger CTA
Admin interface where applicable
20. ACCESSIBILITY

Implement:

Semantic HTML
Keyboard navigation
Visible focus states
Proper labels
Accessible buttons
Image alt text
Good contrast
Error messages associated with form fields

Do not use icons as the only indication of important actions.

21. PLAYWRIGHT TESTING

Use Playwright to test real user flows.

At minimum test:

Homepage
Open homepage
Verify products load
Verify navigation works
Product
Open product
Select variant
Change quantity
Add to cart
Cart
Open cart
Verify product
Change quantity
Verify total
Remove item
Order
Add product
Open checkout/order form
Enter customer information
Submit order
Verify order ID
Verify confirmation page
WhatsApp
Create order
Click WhatsApp
Verify generated destination/message contains:
- Order ID
- Product
- Quantity
- Customer information
- Total

Do not actually send real customer messages during automated tests.

Use test data.

22. ERROR HANDLING

Handle:

Product unavailable
Product deleted
Invalid quantity
Invalid phone number
Missing address
Database failure
WhatsApp redirect failure
Messenger failure
Network failure
Expired session
Unauthorized admin access

Errors should be understandable to customers.

Do not expose stack traces or internal database errors.

23. SECURITY

Never:

Put secret API keys in frontend code.
Trust prices from the client.
Trust product availability from the client.
Trust admin status from the client.
Store passwords in plaintext.
Expose database credentials.
Expose private environment variables.

Validate important operations server-side.

Protect admin operations.

Use secure authentication.

24. CONFIGURATION

Business configuration should be centralized.

Examples:

Company name
Company logo
WhatsApp number
Messenger URL
BaridiMob payment instructions
Delivery policy
Supported wilayas
Currency
Contact information
Social media links

Avoid scattering these values throughout components.

Prefer a settings/configuration system.

25. GIT WORKFLOW

Before major changes:

git status

Review current changes.

After completing a logical feature:

git diff

Run tests.

Then commit.

Use meaningful commits such as:

feat: add product catalog
feat: add shopping cart
feat: add WhatsApp order flow
feat: add Messenger order flow
feat: add admin order dashboard
test: add checkout Playwright tests
fix: validate order totals server-side

Do not make one giant commit containing the entire project if smaller logical commits are possible.

26. AGENT WORKFLOW

For every feature, follow this process:

1. Understand
2. Inspect existing code
3. Plan
4. Implement
5. Run type/lint checks
6. Run tests
7. Use Playwright when applicable
8. Inspect visual result
9. Fix discovered issues
10. Summarize changes

Before saying a feature is complete, verify that it actually works.

Do not say:

"Done"

if the implementation has not been tested.

27. DEVELOPMENT PHASES
PHASE 1 — Project foundation

Implement:

Project structure
Design system
Header
Footer
Navigation
Responsive layout
Global configuration

Do not implement payments yet.

PHASE 2 — Product catalog

Implement:

Database
Categories
Products
Product images
Product listing
Search
Filters
Product details

Seed the database with realistic test furniture products.

PHASE 3 — Cart

Implement:

Add to cart
Remove
Quantity
Variants
Totals
Persistence

Test thoroughly.

PHASE 4 — Order system

Implement:

Customer information
Address
Order creation
Order IDs
Order statuses
Server-side price verification
PHASE 5 — WhatsApp

Implement:

WhatsApp configuration
Order message generator
URL encoding
WhatsApp redirect
Order confirmation
Playwright tests
PHASE 6 — Messenger

Implement:

Messenger CTA
Order ID
Customer instructions
Official Meta integration only if required and configured
PHASE 7 — BaridiMob

Initially implement:

Payment instructions
Order/payment reference
Payment pending status
Admin payment confirmation

Do not invent an API.

If an official payment integration becomes available, implement it separately.

PHASE 8 — Admin dashboard

Implement:

Admin authentication
Products
Categories
Orders
Inventory
Payment status
Customer information
Settings
PHASE 9 — Testing

Use Playwright for:

Browsing
Search
Product selection
Cart
Order creation
WhatsApp flow
Messenger flow
Responsive UI

Fix all critical issues.

PHASE 10 — Production preparation

Before deployment verify:

Environment variables
Database security
Admin authentication
RLS/security policies
Image optimization
SEO
Error handling
Mobile UI
Performance
Backup strategy
Production database
Domain
HTTPS
28. IMPORTANT BUSINESS LOGIC

The website is NOT a traditional automatic card-payment e-commerce store.

The primary business flow is:

Browse
   ↓
Product
   ↓
Cart
   ↓
Order request
   ↓
WhatsApp / Messenger
   ↓
Human admin confirms order
   ↓
BaridiMob payment
   ↓
Admin verifies payment
   ↓
Order processing
   ↓
Delivery

Keep this distinction throughout the application.

The customer should always understand whether an action:

submitted an order request
contacted the company
confirmed an order
or actually completed payment

Never represent one state as another.

29. FIRST TASK FOR THE AGENT

Before implementing anything, inspect the current repository.

Report:

Framework
Package manager
Current dependencies
Existing pages
Existing components
Existing database configuration
Existing authentication
Existing styling system
Existing environment variables (names only — NEVER reveal secret values)
Existing Git status

Then create a proposed implementation plan based on the existing project.

DO NOT immediately rewrite the project.

Wait for approval before making major architectural changes.

30. DEFINITION OF DONE

The project is considered ready for production only when:

Customers can browse products.
Customers can search/filter products.
Customers can view product details.
Customers can select variants.
Customers can add products to cart.
Customers can submit an order.
Orders receive unique IDs.
Orders are stored securely.
WhatsApp order flow works.
Messenger flow works.
BaridiMob manual payment workflow works.
Admin can manage orders.
Admin can verify payment.
Admin authentication is secure.
Product prices are verified server-side.
Mobile UI works.
Critical Playwright tests pass.
No critical security issues remain.
Production environment variables are configured.
No secrets are committed to Git.
SEO fundamentals are implemented.

31. PROJECT ANALYSIS

STATUS: CURRENT IMPLEMENTATION REVIEW
===========================

What is already implemented:
- steps.md: The complete project specification (full furniture e-commerce requirements)

What is missing:
- Git repository initialized
- Package.json and dependency installation
- Source code (Next.js app, components, database, authentication)
- Database schema and seed data
- Environment configuration

Architecture currently being used:
- None (specification only)
- No framework, package manager, styling system, or existing components

Problems found:
- Repository not initialized (git status shows "not a git repository")
- No code or structure exists despite complete specification
- Project directory contains only steps.md

Phase 1 Implementation Plan:
===========================

1. Initialize git repository
   - git init
   - git add steps.md
   - git commit -m "feat: add project specification"

2. Install preferred stack (Next.js/React/TypeScript/Tailwind/shadcn/ui)
   - npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
   - npx shadcn-ui@latest init
   - Install: clsx, tailwind-merge, lucide-react

3. Create .env.example with names only
   - DATABASE_URL, SUPABASE_URL, SUPABASE_ANON_KEY
   - WHATSAPP_BUSINESS_NUMBER, COMPANY_NAME, COMPANY_LOGO
   - CURRENCY, DELIVERY_POLICY, SUPPORTED_WILAYAS

4. Build directory structure:
   - /app (Next.js App Router)
   - /components/ui (shadcn/ui primitives)
   - /lib (config, utils, supabase client)
   - /public (images, icons)
   - /tests (Playwright)
   - /config (centralized business configuration)

5. Implement Phase 1 deliverables:
   - Design system using Tailwind config (premium/modern colors, spacing, typography)
   - Header (logo, navigation, search input, mobile-responsive)
   - Footer (company info, social links, policy links)
   - Navigation (mobile-first hamburger menu, category links)
   - Responsive layout (test at 375px, 390px, 430px, 768px, 1024px, 1440px)
   - Global configuration (lib/config.ts with company settings)

6. Do NOT implement payments, cart, or product catalog yet (Phase 1 exclusion)

7. Verify with npm run dev, check layout, commit "feat: project foundation"

NEXT STEPS:
1. Run "npm run dev" to verify the setup
2. Run "npm test" to check for linting/type checking issues
3. Commit initial implementation
4. Continue with Phase 2 (Product catalog) after approval
FINAL AGENT RULE

Act as a senior full-stack engineer working alongside the project owner.

Do not blindly generate code.

Understand the existing system first.

Prefer simple, reliable architecture over unnecessary complexity.

When there are multiple technically valid solutions, explain the tradeoffs briefly and choose the simplest solution appropriate for the current stage.

Build incrementally.

Test what you build.

Never fake successful payment, authentication, API calls, or external integrations.

Never claim that something works without verifying it.