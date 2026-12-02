# FoodBankHub — Product and UI redesign brief

**Audience:** Claude Design  
**Goal:** Redesign the complete FoodBankHub experience while preserving the existing product workflows, permissions, and money/inventory rules. Provide a cohesive system across provider, donor, needy, supplier, and admin experiences.  
**Project type:** Django web application for coordinating food-bank supply, community donations, forecasting, and verified food distribution in Malaysia.

## 1. Product in one paragraph

FoodBankHub connects food-bank providers, approved food suppliers, donors, needy community members, and platform administrators. Providers manage stock and forecast shortages. Donors fund food needs through an FPX sandbox checkout. Suppliers fulfil purchase orders. Needy users report food collected using each food bank's unique QR code. FoodBankHub keeps the audit trail from donor funding to supplier delivery and distribution.

## 2. Design objective

Redesign the existing screens into a clear, consistent, trustworthy, accessible application. The current product already has a dark forest-green and mustard-gold identity, role-specific dashboards, side navigation, forms, tables, charts, a guided tour, and responsive CSS. Improve hierarchy, spacing, typography, readability, and task completion while retaining real workflows. Design first for desktop but make all primary actions usable on phones and tablets. Several users may be older adults or have limited digital confidence: use plain labels, large controls, readable contrast, clear status text, helpful error recovery, and avoid relying on color alone.

Do not turn this into a generic charity landing page. It is an operational product with inventory, forecasting, donations, procurement, fulfilment, approvals, and distribution records.

## 3. Users, permissions, and goals

### Provider / food-bank organization

- Registers with organization name, email, phone, physical address, operating hours, service-area postcodes/zones, storefront/signage photo, supporting organization document, and password.
- Waits for administrator approval; approval/rejection is communicated by email. Supplier panel is selected in profile management from approved suppliers, and only one preferred supplier is active at a time.
- Manages food inventory, stock thresholds, supplier-linked item prices, historical consumption data, forecasts, alerts, donor-funded needs, purchase orders, deliveries, QR distribution, and reports.
- Has a unique QR code for its own food bank. The QR must bind needy reports to that provider.
- Can confirm a delivery only after physically receiving the supplier order.

### Donor

- Registers with name, email, optional phone, and password.
- Finds urgent food needs, sees item/unit price and provider/supplier context, selects food needs for **one provider per FPX transaction**, pays the platform, sees funding progress, and accesses donation history and a PDF payment receipt.

### Needy community member

- Registers with name, phone, optional email, full home address (house/street/postcode/city/state), and password.
- Uses the provider's QR code to record food taken. The system checks provider identity, service area, stock, and allowance before accepting a report. Accepted reports reduce stock; blocked attempts must be understandable and recorded.

### Supplier

- Registers with business name, SSM number, business license, contact person, email, phone, bank name/account, and password.
- Must be approved before normal supplier access. Maintains its product catalog, item prices, and available supplier stock; sees only orders addressed to that supplier; accepts, ships, and marks orders delivered; can see payout status.

### Platform administrator

- Reviews provider and supplier registrations and documents, manages users, monitors donations and payment exceptions, and records supplier payout after a provider confirms delivery.
- Donor funds go to the **platform admin account first**. Admin pays suppliers after delivery confirmation. Providers receive food, never cash payouts.

## 4. Core journeys and non-negotiable rules

### Provider operating journey

1. Register or sign in; see pending approval state if not yet approved.
2. Set up inventory and stock thresholds.
3. Choose one approved supplier in profile management.
4. Upload existing consumption data (CSV) and/or enter optional estimated monthly baselines.
5. Review 7-day and 30-day per-item forecasts, forecast history, and accuracy where enough actual data exists.
6. Review current and forecast low-stock alerts.
7. Track donor funding for urgent needs and create supplier orders from funded quantity.
8. Supplier progresses the order through `PENDING → ACCEPTED → SHIPPED → DELIVERED`.
9. Provider confirms physical receipt. Inventory increases once only after this confirmation.
10. Print and place the provider-specific QR at the food bank; accepted needy self-reports reduce stock.
11. Review monthly reports and supplier ratings/history.

### Money and order rules

- A donation is paid to the platform through Billplz FPX sandbox. Never suggest that donor money goes directly to a provider.
- The provider can order either the fully funded quantity or a partially funded quantity. Example: target 10 units; donors have funded 5; the provider may create an order for 5 units. The order removes/clears that quantity from active urgent-needs fundraising so donors are not charged again for the same quantity.
- An item must not be ordered for more than its paid donor-funded quantity through the donor-funded ordering flow.
- Supplier payout is an admin action and is allowed only after provider delivery confirmation.
- Creating, accepting, or shipping an order does not change provider inventory.
- Confirming delivery is idempotent: repeated submits or refreshes must never increase stock twice.
- Supplier sees only its own purchase orders; provider sees only its own.
- Snapshot supplier product price into PO line items so old orders do not change when catalog prices change.
- FPX sandbox is for development/demo, not a live payment claim. Failed payments need a clear retry/status path.
- Receipt is a payment receipt. Do not claim LHDN tax deduction or issue an LHDN tax statement.

### Forecasting, alerts, and history rules

- Prophet demand forecasting is organized by provider and food category/item; show 7-day and 30-day views and retain forecast snapshots for comparison.
- Historical uploads should be browsable by month and selected item, not one ungrouped wall of records.
- Historical records are optional/partial. Do not require every month or item before saving. State clearly: **more complete, accurate history can improve forecast accuracy**.
- Weekly retraining is scheduled Sunday at 2:00 AM local setup time; daily provider automation is scheduled 6:00 AM and refreshes 7-/30-day snapshots, accuracy, urgent needs, low-stock alerts, and configured report retention. The computer/services must be available for these local scheduled tasks.
- Low-stock safety buffer is **10%**.
- High-priority alerts can identify items with less than 48 hours of cover. Show a clear suggested quantity and an actionable next step.
- Daily/weekly automation and email depend on local configuration. Do not imply a cloud service is always on.
- User's intended retention is 12 months by default and configurable by admin; backups rotate the latest 12 weekly copies.

## 5. Current product areas and screen map

Routes below are from the local Django URL configuration and can help Claude orient the design. Use friendly screen names in designs; route names are implementation references only.

| Area | Current screen/function | Route reference |
|---|---|---|
| Public/auth | Login; role-specific provider, needy, donor, supplier registration | `/`, `/provider-register/`, `/needy-register/`, `/donor-register/`, `/supplier-register/` |
| Provider | Dashboard and application tour | `/provider-dashboard/`, `/provider-guide/restart/` |
| Provider | Inventory list/add/edit; alerts; choose supplier/catalog | `/inventory/`, `/inventory/add/`, `/inventory/low-stock-alerts/`, `/inventory/suppliers/` |
| Provider | Demand forecasts and historical data | `/forecasting/view-forecast/`, `/forecasting/historical-data/` |
| Provider | Urgent needs management | `/urgent-needs/provider/` |
| Provider | Supplier order list, create, detail, confirm delivery, rate supplier | `/orders/`, `/orders/create/`, `/orders/<id>/`, `/orders/<id>/confirm-delivery/` |
| Provider | Distribution, QR/self-report support, usage and monthly reports | `/reports/`, `/reports/daily/`, `/reports/usage/`, `/self-report/qr.png`, `/self-report/<token>/` |
| Donor | Browse provider directory/needs, cart, checkout, history/receipts | `/donations/providers/`, `/donations/needs/`, `/donations/cart/`, `/donations/history/` |
| Needy | Provider finder, QR self-report, history | `/needy/find/`, `/needy/scan/`, `/needy/history/` |
| Supplier | Supplier dashboard and supplier orders/payouts | `/supplier-dashboard/`, `/orders/supplier/`, `/orders/supplier/payouts/` |
| Admin | Admin dashboard, approvals, users, donation transactions, payouts | `/admin-dashboard/`, `/admin/approvals/`, `/donations/admin/`, `/orders/admin/payouts/` |

Provider sidebar priority currently requested: **Dashboard → Food inventory → Inventory monitoring → Demand forecast → Urgent needs → Supplier orders → Donation monitoring → Reports**. Remove “More tools” grouping and do not show Service areas in the sidebar. Provider profile management should be accessible by clicking the profile identity area. The dashboard should offer a mustard **Application tour** button. Tour steps should point to the real related UI element, including the **Historical data** button on the forecast page, the inventory monitoring sidebar item, the actual **Create purchase order** button, and the unique QR-print action.

## 6. Dashboard and visualization requirements

- Provider dashboard: concise greeting, food bank identity, high-value KPIs, alert/task priority, and clear quick actions. Avoid crowding the dashboard with every detailed table.
- “Most distributed food”: rainbow-colored pie chart with readable legend/labels, color-blind-aware contrast, and quantities.
- “Collected by food category”: line chart of **paid donation value in RM**, grouped by real calendar month and year. Never show placeholder “Month 1 / Month 2 / Month 3”.
- Forecast detail: line chart per item/time window rather than a static data table; clearly label units because scales differ between items. Make current forecast and earlier saved forecast easy to distinguish.
- Reports: provider can select a month and print a complete month report covering inventory/distribution, donations/funding, alerts, purchase orders, and delivery status. Make print output readable and remove navigation chrome when printing.
- Forecast totals and chart axes should use truthful units/currency; do not mix unit counts with RM.

## 7. Visual direction

- Retain the established FoodBankHub palette: dark forest green, mustard/gold, warm off-white/light neutral, and restrained status colors. Use green/gold as the brand, not every surface as a solid dark panel.
- Carry the existing login visual (photo-led food bank scene + green form area) into a consistent, polished design language. Keep authentication full-screen without an unwanted outer frame, while ensuring forms remain usable on short displays.
- Give each role a recognizable but consistent workspace: shared header, clear active navigation, role identity, clear status and action buttons.
- Use a calm information hierarchy: one page title, short supporting description, primary action, then grouped cards/tables/charts. Use whitespace and alignment consistently.
- Accessibility: generous text size, strong contrast, visible keyboard focus, large click targets, explicit labels, plain language, error summary plus field-level guidance, status text/icons in addition to color, responsive layout, and accessible charts/tables.
- Destructive or consequential actions use a clear confirmation dialog with an explanation; only confirm when required. Prevent changing provider supplier while active urgent needs exist, with direct explanation of how to resolve the block.
- Error screens should be branded and actionable: explain what happened in plain words, preserve entered form content where possible, offer retry/back paths, and never expose technical traces or SQL/database messages to end users.

## 8. Registration and account states

- Strong password requirements and friendly live guidance.
- Validate required fields and file types/sizes before submit; server remains authoritative. Show high-visibility, plain-language messages suitable for older users. Do not render red borders around every empty field before submit.
- Login with a missing email/password should show a brief popup/toast and focus the missing field.
- Provider and supplier should be told that their account is waiting for admin approval and that an email notification will be sent. Approval emails should look like a professional organization notice with clear next steps.
- Approval state design should cover pending review, approved, rejected/needs resubmission, and email delivery unavailable.
- Registration forms should keep typed values after recoverable server errors. Handle duplicate supplier SSM distinctly.

## 9. Domain/data model overview

The current Django project uses a custom `accounts.User` with role and role-profile entities. Main design concepts and relationships:

- `User` → one provider, supplier, or needy profile; donor information is carried by user/donation records.
- Provider → selected supplier panel, service areas, inventory items, forecast snapshots, urgent needs, distribution reports, and purchase orders.
- Supplier → supplier product catalog; product references a reusable food item/category and has supplier-maintained price/stock/status.
- Provider inventory tracks current stock and threshold. Supplier price should remain the source of truth for donor-facing price.
- Urgent need ties provider and food item to target/funded quantities and active/ordered status.
- Purchase order ties provider + supplier; `POItem` ties order + supplier product with quantity, price snapshot, and subtotal.
- Donation/payment records tie donor checkout to one provider and funded needs/lines; payments keep transaction status and receipt reference.
- Needy distribution report ties needy user + provider + food item/quantity/time, with lot allocation for traceability where applicable.
- Forecast snapshots/history tie provider + item + window/run dates, predicted quantities, and actual/accuracy values.
- Low-stock alerts tie provider/inventory item to severity, suggested quantity, timestamp, and read state.
- Ratings/reviews are associated with the supplier/provider order workflow.

The local project has a generated DDL reference at `docs/database_schema.sql`. Treat this overview as a product map, not a replacement ERD. Preserve current model relationships and history when creating designs.

## 10. Existing technical context

- Django 5.0.14, custom Django auth, MySQL; local development also has a SQLite file.
- Server-rendered Django templates, CSS3, and Vanilla JavaScript. Existing app styling includes role portal stylesheets and role-specific JS.
- Prophet forecasting; qrcode library for provider QR; Billplz FPX sandbox integration; Gmail SMTP for some email notifications; PDF receipts/reports.
- Local Windows Task Scheduler supports daily automation, weekly retraining, and weekly DB backups. Its execution depends on the machine, database, and configured external services being available.
- This is not a production payment deployment. Keep sandbox/payment language explicit.

## 11. Screenshot and visual references

### Available screenshot

![Historical data error screen](screenshots/historical-data-error.png)

This is the user's real screenshot of `/forecasting/historical-data/` returning a temporary issue in a branded error screen. It was captured before a missing database migration was applied. It is included to communicate the existing error-state concern; **do not copy its old error as current behavior or treat its layout as the desired redesign**. Future error UI should stay calm, give a human-readable explanation and next steps, and hide technical diagnostics.

### Existing visual cues seen in the product conversation

These earlier screenshot files were not available for direct bundling, so this section records what they showed rather than recreating them:

1. **Login:** full-screen layout with food-bank image on the left and dark-green login panel on the right; mustard highlights and primary button. User asked for a larger card/full-screen composition without outer page borders.
2. **Provider dashboard:** dark-green fixed side navigation, white header, warm pale background, four KPI cards, quick action cards, and dashboard charts. User requested the sidebar priority listed above and collapsible/open-close behavior.
3. **Provider supplier panel:** approved supplier cards with supplier rating, contact, active catalog count, and a selected supplier state. Changing panel must be blocked while there are active urgent needs.
4. **Demand forecast:** item-by-item line charts; user requested a horizontal left/right carousel/slider for graph cards. Historical data should be associated with calendar months and selected item, not forced to fill all cells.
5. **Provider onboarding tour:** dark overlay/spotlight, mustard outline, accessible tooltip with back/next/skip, and restart button. Each step must highlight the actual target. Include print and physical placement of provider-specific QR for needy self-reporting.
6. **Forms and errors:** registration forms need clearly visible white inputs, larger and obvious guidance, field-level errors after submit, helpful toast/popup for missing login values, and preserve entries after server failure.
7. **Supplier orders:** order list/detail should distinguish pending, accepted, shipped, delivered, provider-confirmed, and paid states; explain when inventory changes and who is paid.

## 12. Suggested deliverables from Claude Design

1. A system-wide design system (color tokens, type scale, spacing, buttons, inputs, cards, tables, status badges, dialogs, alerts, charts, navigation, accessibility states).
2. Responsive high-fidelity screens for login and each role's main dashboard.
3. Complete provider workflow screens: profile/supplier selection, inventory, monitoring/alerts, historical upload, forecast, urgent needs, donor funding progress, PO creation for partial/full funded quantities, supplier order tracking, delivery confirmation, QR print, and reports.
4. Donor discovery, cart, single-provider checkout, payment result, donation history and receipt screens.
5. Needy provider finder, QR/self-report, validation/blocked state, success, and history.
6. Supplier product catalog, purchase order actions, delivery progression, invoice/payout status.
7. Admin approvals, user management, payment exception and supplier payout-after-confirmation screens.
8. Empty/loading/success/error/pending/rejected states; desktop, tablet and mobile responsive variants.
9. Prototype interactions that demonstrate role navigation and the funding → order → delivery → inventory → distribution lifecycle.

## 13. Acceptance checklist for the redesign

- [ ] Someone can identify their role and next action immediately after sign-in.
- [ ] Provider journey is ordered by daily importance and profile is reachable from profile identity area.
- [ ] Donors see exact unit price, provider, progress in RM/quantity as appropriate, and no misleading payment destination.
- [ ] Partial donor funding supports a PO only for the paid quantity and removes that quantity from active needs.
- [ ] Inventory changes only after needy reporting or provider delivery confirmation; delivery confirmation cannot double-count.
- [ ] Each QR is provider-specific, clearly printable, and placed physically at the food bank.
- [ ] Supplier sees only its own orders; provider sees only its own orders.
- [ ] 10% stock safety buffer is used consistently in alert copy and calculations.
- [ ] Charts use actual calendar labels, correct measures, and legible units.
- [ ] Historical data can be partial; more history is encouraged, not required.
- [ ] Account approval, payment failure, blocked service-area report, empty inventory, and server errors have clear, recoverable states.
- [ ] No LHDN tax-deductibility promise; no cash payout to providers.
- [ ] WCAG-minded contrast, focus, text, labels, and keyboard operation are covered.

## 14. Workflow diagram

```mermaid
flowchart LR
  P[Provider sets stock, supplier, history] --> F[Forecast and 10% buffer]
  F --> A[Urgent need and low-stock alert]
  A --> D[Donor pays platform via FPX sandbox]
  D --> G[Paid quantity tracked per need]
  G --> PO[Provider orders funded quantity: full or partial]
  PO --> S[Supplier accepts, ships, marks delivered]
  S --> C[Provider physically confirms delivery]
  C --> I[Inventory increases once]
  C --> PAY[Admin pays supplier]
  I --> QR[Provider prints unique food-bank QR]
  QR --> N[Needy user self-reports collection]
  N --> V[Provider/service-area/stock checks]
  V --> R[Valid report reduces inventory]
  R --> F
```

