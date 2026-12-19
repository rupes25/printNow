# PrintNOW delivery and verification report

19 December 2026 · Local verification · Production release pending

## Follow-up on the shop image upload

The development APIs listening on 8080 and 8081 were running pre-update code. In isolated Chrome testing a 2.26 MB PNG produced a 401 from the old service despite authenticated shop access returning 200. The server logged MaxUploadSizeExceededException. The current owner service returned 200 with identical bytes against the local storage fixture. A separate oversized request above the new 10 MiB limit returned 413 in API testing.

The image input is now keyboard focusable. Missing images use the existing form warning. The Axios client verifies the session with the authentication service when multipart requests return 401. A valid session keeps the form and selected file for retry. A missing session still redirects to login. Both paths, the empty-image warning, and successful retry passed the browser regression check.

After the isolated audit, the transactional upgrade was applied to the local development owner database. Shop, service, request and attachment counts were unchanged. Both development services were restarted from IntelliJ. Credentialed CORS preflight succeeded from localhost:5174 on both APIs. Live Cloudinary remains untested.

For this machine the services also load optional user-local settings in ~/.printnow/local.properties and the owner service loads ~/.printnow/owner.properties. They reuse the previous local connection and signing settings outside Git. Environment variables take precedence. Local schema validation is enabled. Never copy these local files into source control or use the previously tracked credentials for deployment.

## A. Architecture and workflow

The frontend is a React 19 and Vite 8 single-page app. React Router handles navigation. AuthContext holds the current profile, components own local form state and Axios sends credentialed HTTP requests. The two Java 21 Spring Boot 4.1.1 services use Spring Security, Bean Validation, JPA and PostgreSQL. There is no separate Node API in this checkout. The root and backend npm manifests are separate from the Vite app.

The authentication service registers users and owners, hashes passwords with BCrypt and issues a one-hour JWT in an HttpOnly cookie. The owner service verifies the same signature, reads the subject and role, and serves both the owner and customer APIs. The user ID associates accounts with shops and requests across services. Shops own services by ID. Modes, sides and file metadata use collection tables. A request snapshots customer, shop, service name, settings, creation time and total. The status board polls every five seconds. Shop and service lists on customer screens refresh every 15 seconds.

## B–D. Findings, fixes and completed functionality

| Finding and root cause | Change |
|---|---|
| ProtectedRoute was unused. An inactive Axios interceptor left expired sessions in memory. A wrong-role API denial could turn into a 401 during error dispatch. | Nested role guards, profile verification on refresh and sign-in, session clearing on protected API 401, distinct 403 responses. Logout waits for the cookie-clearing response. Registration follows the session the server creates. |
| Both tracked properties files contained literal credentials. Cookie writes had no active CSRF check. | Externalized configuration, explicit trusted origins and a required custom request header for the SPA. Spring CSRF protection still applies to writes without that header. Scope public auth paths to login, registration and logout. |
| Duplicate checks could race with a database constraint. Trimmed names and BCrypt inputs needed checks. | Return conflicts for integrity errors, validate normalized name length, use locale-independent email comparison and enforce the 72-byte BCrypt limit. Existing case-sensitive usernames and unique database fields remain. |
| Owner dashboard had links only. Pricing views selected the first shop. Creation relied on transient state with no path back to manage facilities. | Show the owner, their shops and pending count. Add the shop picker, owned shop edits, open/closed status, service editor, format and availability controls and owned service lookup. Alternate pricing lists all shops. |
| Customer selection could dereference a null shop. The form showed shop/service data under username/phone and silently chose the first settings. | Reload the active shop, handle missing selections, use the signed-in profile, display supported formats and selectors, show a priced summary and verify availability, ownership and settings on the server. |
| The old endpoint accepted file names and sizes only. Page totals were client-selected and no file bytes existed for the owner. | Validate multipart bytes and names, parse PDFs with PDFBox, decode images with ImageIO, count pages and check the quote at submission. Save authenticated Cloudinary raw asset references and issue attachment downloads through an owner-authorized backend endpoint. Public shop images use owner-specific paths. |
| Repeated requests and simultaneous decisions lacked database safeguards. Rejection was absent. | Unique submission UUID, transactional creation and best-effort cleanup of acknowledged uploads on rollback. Lock the request row for status changes. Support PENDING → ACCEPTED → COMPLETED and PENDING → REJECTED. Preserve ACCEPTED as the API label for approved work. |
| Old polling failures persisted. Several requests lacked useful error feedback. | Clear errors on recovery, prevent overlapping owner board refreshes and stale action responses, validate API response shapes, disable busy submissions and expose loading, error and empty states. |

## E. Notifications

Added react-hot-toast to the existing frontend. The root Toaster uses the existing green and sage variables, Inter/system fonts, responsive width, top-right placement and noninteractive styling. Success and ordinary notices last 3.5 seconds, errors 4.5 seconds. Loading indicators are dismissed or replaced on completion. Errors from the API use assertive announcements and common message IDs. Other notices use the library’s polite status region. Inline errors remain near the forms.

Replaced alerts in Login, Signup, UserHomepage, OwnerShopCreate and OwnerComponentCreate. Added feedback for logout, shop and service changes, pricing, validation, file checking, upload, download failures, request submission and decisions. No confirmation dialog was removed. The unused password-recovery control is hidden as requested.

## F. File inventory

All paths below are relative to the repository. Both services use src/main/java/com/printNOW under the listed module.

### backend/authentication-service

| File | Purpose |
|---|---|
| src/main/resources/application.properties | External database and origin configuration. Preserve cookie settings. |
| src/main/java/com/printNOW/authentication_service/controller/ApiExceptionHandler.java | Account conflict handling. |
| src/main/java/com/printNOW/authentication_service/dto/RegisterReq.java | Email length bound. |
| src/main/java/com/printNOW/authentication_service/security/CorsConfig.java | Configurable trusted origins. |
| src/main/java/com/printNOW/authentication_service/security/JwtAuthenticationFilter.java | Validate token subject, expiration and role. |
| src/main/java/com/printNOW/authentication_service/security/SecurityConfig.java | CSRF handling, auth allowlist and 401 handling. |
| src/main/java/com/printNOW/authentication_service/service/UserService.java | Validate credentials and normalize email. Preserve existing cookie work. |

### backend/owner

Java production paths in this table are relative to backend/owner/src/main/java/com/printNOW/owner.

| File | Purpose |
|---|---|
| backend/owner/pom.xml | Add Apache PDFBox for page verification. |
| backend/owner/src/main/resources/application.properties | External credentials, trusted origins and multipart limits. |
| backend/owner/upgrade-print-requests.sql | New transactional PostgreSQL schema upgrade for existing databases. |
| backend/owner/src/test/java/com/printNOW/owner/PrintWorkflowTests.java | New regression tests for tokens and file handling. |
| controller/ApiExceptionHandler.java | Map upload size and constraint conflicts. |
| controller/CustomerController.java | Multipart page counting and submission. |
| controller/ImageController.java | Associate uploads with the authenticated owner. |
| controller/PrintRequestController.java | Authorized file download and rejection endpoints. |
| controller/PrintingServiceController.java | Service lookup and update. |
| controller/ShopController.java | Owned shop updates. |
| dto/PriceRequest.java | Enforce database currency precision. |
| dto/PrintRequestCreate.java | Submission key, price, document bounds and file identifiers. |
| dto/PrintRequestResponse.java | Snapshot service name. |
| dto/PrintingServiceRequest.java | Rate precision and format/availability input. |
| dto/PrintingServiceResponse.java | Expose formats and availability. |
| dto/ShopRequest.java | Bound reviews, image URL and rating precision. |
| model/PrintRequest.java | Submission uniqueness and stored file and service references. |
| model/PrintRequestStatus.java | REJECTED status. |
| model/PrintingService.java | Nullable availability and PDF/image options for compatibility. |
| repository/PrintRequestRepository.java | Submission lookup and locked owner-scoped request lookup. |
| security/CorsConfig.java | Configurable origins. |
| security/JwtAuthenticationFilter.java | Token claim checks. |
| security/SecurityConfig.java | CSRF and correct status on internal error dispatch. |
| service/ImageService.java | File validation, storage, compensating cleanup and retrieval. |
| service/PrintRequestService.java | Validate quotes, persist uploads, snapshot details and lock decisions. |
| service/PrintingServiceManager.java | Ownership checks, option validation, editing and filtering. |
| service/ShopService.java | Edit shops, check images and exclude unavailable or ownerless shops. |

### frontend

| File | Purpose |
|---|---|
| package.json | Toast dependency. |
| package-lock.json | Locked dependency tree. |
| src/main.jsx | Root notification settings. |
| src/App.jsx | Protected route groups and fallback. |
| src/api/axios.js | Configurable URLs, request header, response shape checks and centralized errors. |
| src/auth/AuthContext.jsx | Verify profile and preserve state on failed logout. |
| src/auth/ProtectedRoute.jsx | Role checks for nested routes and login redirect. |
| src/common/Login.jsx | Session verification, feedback and recovery control removal. |
| src/common/Signup.jsx | Input checks, session verification and routing. |
| src/components/Navbar.jsx | Profile initial and role-aware home link. |
| src/components/OwnerShop.jsx | Owner management link and correct zero rating. |
| src/components/PriceForm.jsx | Multiple shops in alternate price editor. |
| src/components/PrintCard.jsx | Service format, visibility and edit action. |
| src/components/ProfilePicInfo.jsx | Current profile and guarded logout. |
| src/components/StudentPrintRequest.jsx | Request details, file downloads and decisions. |
| src/components/UserNotification.jsx | Request history details, currency and rejection. |
| src/components/UserPrintDetails.jsx | File checks, settings, authenticated identity, quote and submission. |
| src/components/UserPrintType.jsx | Formats and per-submission identifier. |
| src/css/componentCSS/StudentPrintRequest.css | Download, rejection and wrapping styles. |
| src/css/componentCSS/UserNotification.css | Match ACCEPTED status. |
| src/css/componentCSS/UserPrintDetails.css | Match controls to existing fields. |
| src/css/ownerCSS/OwnerComponentCreate.css | Format and availability control styling. |
| src/css/ownerCSS/OwnerPriceChange.css | Shop selector and action spacing. |
| src/css/ownerCSS/OwnerRequests.css | Compact empty pending panel on small screens. |
| src/owner/OwnerComponentCreate.jsx | Create and edit facilities, price, formats and availability. |
| src/owner/OwnerHomepage.jsx | Owner identity, pending count and shop cards. |
| src/owner/OwnerPriceChange.jsx | Picker and shop-specific actions. |
| src/owner/OwnerPriceEdit.jsx | Load the owned service directly and return to its shop. |
| src/owner/OwnerRequests.jsx | Rejections, live counts and synchronized actions. |
| src/owner/OwnerShopCreate.jsx | Create or edit, image preview and validation. |
| src/owner/OwnnerPriceZone.jsx | Label decorative pricing as an example. |
| src/user/UserHomepage.jsx | Shop refresh and loading/error recovery. |
| src/user/UserSelectOption.jsx | Fresh shop data, loading and safe invalid routes. |

The new root PRINTNOW_AUDIT.md contains this inventory, verification checklist and rollout guidance. Existing IDE files and the separate root and backend npm manifests were left alone.

## G. Feature verification checklist

Previous status reflects source inspection. Only the initial lint check was run against unchanged sources. “Blocked” in that column includes absent workflows. Results refer to local testing unless a different environment is stated.

| Feature | Previous Status | Current Status | Test Result |
|---|---|---|---|
| Customer and owner registration | Partially working | Fixed and verified | Chrome created both roles and entered the correct dashboard. |
| Duplicate registration and empty forms | Partially working | Fixed and verified | API 409 for repeated registrations and 400 for empty registration. Browser required fields blocked empty submits. |
| Login, BCrypt and logout | Partially working | Fixed and verified | Both roles logged in with valid passwords and received errors on invalid passwords. Logout cleared access. Test records had 60-character hashes. |
| Profile, refresh and role navigation | Partially working | Fixed and verified | Profile email, page reloads, unauthenticated direct access and wrong-role URLs checked. |
| Invalid, expired and missing sessions | Partially working | Fixed and verified | Invalid cookies produced 401. JUnit rejected an expired signed token. Clearing the live browser cookie redirected the polling dashboard. |
| CORS and CSRF controls | Partially working | Fixed and verified | Allowed browser origin worked. Foreign origin and missing write header returned 403. |
| Owner dashboard and shop selection | Partially working | Fixed and verified | Two shops, management links, selector and alternate rates table exercised in Chrome. |
| Shop creation, edits and status | Partially working | Fixed and verified | Local image upload, create, rename, close, reopen, invalid image and cross-owner denial tested. |
| Service management | Partially working | Fixed and verified | Multiple modes and sides, service rename, valid and invalid options, disabling services and disabling image support tested. |
| Pricing and currency precision | Partially working | Fixed and verified | Updated ₹2.50 to ₹3.25. Negative, excessive precision and another owner’s changes rejected. |
| Customer shop and service lists | Partially working | Fixed and verified | Active shop details, empty state, missing shop, malformed response, network error and unavailable services checked. |
| Request summary and settings | Partially working | Fixed and verified | Selected color, double side, two copies. Two-page PDF plus PNG produced three pages and ₹19.50. |
| PDF, PNG and JPEG validation | Blocked | Implemented and verified | Browser PDF and PNG, JPEG unit test, damaged, renamed, empty, unsupported and oversized data tested. |
| Multipart upload and retrieval through backend | Blocked | Implemented and verified | Real SDK against local HTTP fixture. Both attachments compared byte for byte. No asset ID in response. |
| Live Cloudinary credentials, delivery and cleanup | Not tested | Not tested | Local-only testing requested. Account policy, live signing, CDN and partial provider-side cleanup remain unverified. |
| Price, mode and page integrity | Partially working | Fixed and verified | API rejected altered prices, page counts, wrong shops, unsupported settings and zero copies. |
| Retry and failed upload handling | Blocked | Implemented and verified | Same submission UUID rejected. Simulated storage failure returned 502 with no order persisted. |
| Customer and owner isolation | Partially working | Fixed and verified | Separate credentials could not access another user’s history, manage another shop, update a foreign job or download its files. |
| Acceptance and completion | Partially working | Fixed and verified | Customer observed both transitions through polling. Pending-to-completed rejected. |
| Rejection and concurrent decisions | Blocked | Implemented and verified | Separate rejection visible to customer. Concurrent accept/reject produced one success and one conflict. |
| History and details | Partially working | Fixed and verified | Refreshed customer view retained completed and rejected jobs. Expanded details checked. |
| Toast coverage | Blocked | Implemented and verified | Success, error, warning, loading, information, repeated-error deduplication and timed dismissal checked. No browser dialogs. Screen reader audio not tested. |
| Responsive layout | Not tested | Working | Chrome desktop 1400 px and mobile viewports 390 and 375 px. No page-width overflow on sampled workflow screens. |
| PostgreSQL schema and constraints | Partially working | Fixed and verified | Tested a new cluster and a representative pre-upgrade status constraint. Production data was never used. |
| Password recovery | Blocked | Blocked | Hidden by request. No provider, reset service or email flow exists. |
| Static landing content | Not tested | Working | Root loaded after logout. Marketing links and animations were not exhaustively tested. |
| Legacy ownerless shops and metadata-only files | Blocked | Blocked | Hidden ownerless shops and explicit unavailable files. No ownership or file bytes can be inferred safely. |
| Frontend build and lint | Not tested | Working | Both commands exited successfully. |
| Backend builds and tests | Not tested | Working | Both packages built. Six tests passed. |

## H. Test evidence and scope

- Used the existing Maven wrappers and JDK 21, Node 24, Vite’s development server, headless Chrome via Playwright and isolated PostgreSQL 17 databases. Used alternate local ports because the usual ports were already occupied. The API and browser harnesses were temporary QA tools outside the repository. Four new regression tests remain in the owner module.
- Ran npm run lint and npm run build in frontend. Production build transformed 127 modules. Both modules passed mvnw.cmd -B package including one authentication context test, one owner context test and four workflow tests. No tests skipped.
- The 63-request HTTP run used four accounts and included positive, negative, concurrent and provider failure cases. The two-context Chrome run exercised registration, login, cookie persistence, shop setup, rates, uploads, downloads, history, decisions, empty states, offline responses and invalid JSON shapes. The empty shop response, disconnected API and malformed response were injected in the browser. User-facing and repository checks accompanied those simulations.
- Local storage used the Cloudinary Java SDK pointed at a loopback HTTP fixture with synthetic credentials. The browser intercepted public image delivery. All other normal workflow calls used the actual application and PostgreSQL. The fixture checked for signed requests and authenticated document type. It did not validate Cloudinary’s cryptographic signature or enforce its account settings.
- Final browser runs had zero unexpected page exceptions or application console errors. Expected network failures included signed-out profile checks, incorrect passwords, a missing shop, simulated network errors and session loss. No unexpected errors appeared in the final service logs. Some development startup warnings concerned Hibernate open-in-view, Spring’s generated default user and the Mockito agent.
- Database inspection across local runs found ten distinct submission IDs for ten persisted requests, 18 file references with 18 unique file IDs and zero missing request/shop/service associations. An isolated schema with an existing ACCEPTED row retained that row after the upgrade and accepted REJECTED.
- Reviewed the changes in the root and nested frontend Git working trees. Both diff whitespace checks passed. No app-level alert calls or console logging remained in frontend/src. Existing cookie flags and both local CORS origins were retained. No commit, push, history rewrite or production migration occurred.

## I. Remaining risks and decisions

1. The original tracked backend/authentication-service/src/main/resources/application.properties and backend/owner/src/main/resources/application.properties contained database and JWT credentials. The owner file also contained Cloudinary settings and secrets. They were removed from working-tree source. Earlier Git revisions and prior build artifacts may still contain them. No credentials were rotated. Arrange replacement before release, including a new shared JWT signing secret.
2. Live uploads were expressly excluded. Verify the configured account with approved synthetic files, including public shop image display, authenticated raw PDF and image download, denied unsigned access, and cleanup after a mixed-success batch. Check [Cloudinary media access controls](https://cloudinary.com/documentation/control_access_to_media) and [raw public ID requirements](https://cloudinary.com/documentation/upload_parameters). A public image can remain unused if upload succeeds and shop saving fails. Existing and replaced assets were not deleted.
3. The existing model charges a single per-page or per-image rate for a service, regardless of mode or side. An image counts as one page. Duplex does not halve the price. Old services without format flags retain both previously accepted formats and default to available. Owners should review those settings. Owner-supplied review counts and ratings remain as in the existing application.
4. New technical limits are 10 attachments, 10 MiB each, 25 MiB total and 25 million pixels per image. The multipart envelope allows 26 MiB. Files are sent to the backend once to count pages and again for final validation and storage. No antivirus service was introduced. File parsing and content checks do not establish that a file is malware-free.
5. No physical printer integration, load test, other browser engines, physical devices or production HTTPS test were exercised. The app’s workflow ends when the owner marks the job complete. Existing password recovery remains hidden by request. Lost files from earlier metadata-only requests require a customer resubmission.
6. The root repository already tracks node_modules and has separate npm manifests. The nested frontend repository and existing unrelated IDE state were preserved. Use frontend for all UI dependency commands.

## J. Configuration and upgrade

| Process | Configuration |
|---|---|
| Both backends | DB_USERNAME, DB_PASSWORD and JWT_SECRET. Use the same high-entropy JWT secret of at least 32 UTF-8 bytes in both processes. Supply database credentials separately per process as needed. |
| Authentication | AUTH_DB_URL as a PostgreSQL JDBC URL. AUTH_COOKIE_SECURE defaults to false for local HTTP. Enable for HTTPS. AUTH_COOKIE_SAME_SITE defaults to Lax. |
| Owner | OWNER_DB_URL as a PostgreSQL JDBC URL, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET. Credentials belong only in the server environment. |
| Both APIs | APP_ALLOWED_ORIGINS as comma-separated exact frontend origins. Defaults allow localhost ports 5173 and 5174 over HTTP. Replace them with trusted deployment origins. |
| Frontend | VITE_AUTH_API_URL defaults to http://localhost:8080/api/auth and VITE_API_URL to http://localhost:8081/api. These values are public at build time. |

Use the same hostname for the two API URLs because the token is a host-only cookie. A shared HTTPS reverse proxy can route /api/auth to the auth service and other /api paths to the owner service. Configure a frontend fallback to index.html for direct React routes. Keep credentialed CORS restricted. The SPA sends X-Requested-With with the value PrintNOW on API calls. A browser cross-origin write must pass preflight to send that header. See [OWASP custom-header guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#employing-custom-request-headers-for-ajaxapi).

For an existing owner database, review the status constraint name and definition against backend/owner/upgrade-print-requests.sql. Back up and test with staging first. The SQL adds nullable format, availability, file-reference, submission and display fields, creates the submission uniqueness index and replaces the standard status check within one transaction. Adapt any custom constraint before rollout. It does not remove tables, rows or legacy values. Run the SQL once against the intended owner database before starting the new version. A fresh database uses the existing Hibernate update configuration. Prefer SPRING_JPA_HIBERNATE_DDL_AUTO=validate after provisioning production schemas. Set test database variables before running Maven since the context tests use the configured data source.

From each backend module run .\mvnw.cmd -B package, then .\mvnw.cmd spring-boot:run in separate terminals. From frontend run npm ci, npm run lint, npm run build and npm run dev. Use the current lockfile. Never supply secrets through VITE variables.

API clients must now submit multipart data to POST /api/user/print-request. Send repeated files parts and one application/json request part containing submissionId (UUID), shopId, serviceId, price (unit rate), documentName and printSettings with pages, copies, printMode and side. POST /api/user/print-pages accepts shopId, serviceId and files and returns pages. Reuse the same submission ID for retries of the same order. Document names and sizes alone cannot create a printable request.

## K. Deployment decision

Local builds and the tested owner/customer workflows passed. **Hold production deployment** until exposed credentials are replaced, live storage is verified in an approved environment, the actual schema is checked and upgraded, and HTTPS cookie and origin settings pass a staging smoke test.
