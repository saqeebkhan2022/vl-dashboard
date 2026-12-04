# Victory Line Dashboard V7.1
Use Node.js 20+ and `npm install`, then `npm run dev` or `npm run build`. Configure VITE_API_URL for the V7 backend. Existing V6 permission codes are unchanged.

V7: compact table headers and rows, non-wrapping action headers, wider permission column, grouped date range filters, wide article dialog with cover image on the left and editor on the right (stacked on narrow screens), Draft/Publish/Cancel actions. Drafts still require valid article fields. User Management retains V6 Users, Roles and read-only Permissions. No permission CRUD changes. Shared DataTable styling improvements apply across pages. Brokers and Webinars have CRUD and enable/disable controls. Webinar date/time input is Dubai time. Enabled records are available through the backend public list APIs. The public website itself is not included in this project.

V7.1 (frontend only): individual page files Article.jsx, Career.jsx, IbAgreement.jsx, Registrations.jsx, Brokers.jsx, Webinars.jsx, Overview.jsx, Audit.jsx and UserManagement.jsx. User Management retains the same three tabs and existing LegacyManage implementation. Common request state and controls are shared through useCrud and managementUi. Registrations includes an icon-only View action opening the existing detail/status modal; IB PDF access still requires IB_AGREEMENT. No API or database migration changes.

## V7.2
Requires the matching V7.2 backend. Registration and IB management include role-checked actions, Applicants has a separate page with APPLICANT permission, and Careers has expanded posting fields. Article editor has a navy cover upload button, hashtags and language below the image, no meta-description input, and an Enable featured checkbox. Checked, published articles are eligible for the website featured feed (maximum six newest updated selected articles). Drafts are not public. Existing articles default to unchecked after migration. The public website must consume the backend featured endpoint; no public website source is included. User Management retains its existing three tabs. Run `npm install` and `npm run build` before deployment. Full browser/build verification was not performed in this environment.

## V8
Use V8 backend. Users have display names. Registrations include counts, status tabs, nationality and broker filters, full-page details, audit history, notes, assignment and approval email status. Super Admin alone has the IB archive and email preview/resend. Restricted registration users see only assigned clients. Existing CMS, careers/applicants and directory modules are retained. The prototype was used as a layout reference; no demo client data is included. The UI uses actual server data, not simulated delivery or audit records.

## V8.1
Registration export is available inside the table toolbar. Select columns in the modal and download XLSX. Overview cards and shortcuts navigate to permitted pages. Deploy alongside V8.1 backend.
# vl-dashboard
