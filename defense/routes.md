# Routes and middleware inventory

Generated from actual router registration expressions. POST actions and JSON APIs are included; `USE` rows are middleware mounts, not endpoints. Guards may be inherited: auth, affiliation completion and forced-password-change gates also apply. See permissions in system.md.

| Method | Path | Kind | Source | Registration / explicit guards |
|---|---|---|---|---|
| GET | `/healthz` | HTML / action | [src/app.js:21](../src/app.js) | `app.get('/healthz', async (_req,res) => {` |
| USE | `/` | Middleware mount | [src/app.js:40](../src/app.js) | `app.use('/'+directory,express.static(path.resolve(__dirname,'../public',directory),{dotfiles:'deny',maxAge:config.nodeEnv==='development' ? 0 : 3600000}));` |
| GET | `/contact-admin` | HTML / action | [src/app.js:60](../src/app.js) | `app.get('/contact-admin',require('./routes/support').publicContactHelp);` |
| USE | `/auth` | Middleware mount | [src/app.js:61](../src/app.js) | `app.use('/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-8',legacyHeaders:false,handler:errorLimiter}));` |
| GET | `/account` | HTML / action | [src/routes/account.js:13](../src/routes/account.js) | `router.get('/account', requireAuth, (req, res) => render(req, res));` |
| POST | `/account/profile` | HTML / action | [src/routes/account.js:14](../src/routes/account.js) | `router.post('/account/profile', requireAuth, upload, async (req, res, next) => {` |
| GET | `/avatars/:filename` | HTML / action | [src/routes/account.js:48](../src/routes/account.js) | `router.get('/avatars/:filename', requireAuth, async (req, res) => {` |
| GET | `/complete-profile` | HTML / action | [src/routes/affiliation.js:11](../src/routes/affiliation.js) | `router.get('/complete-profile', requireAuth, async (req,res) => {` |
| POST | `/complete-profile` | HTML / action | [src/routes/affiliation.js:18](../src/routes/affiliation.js) | `router.post('/complete-profile', requireAuth, async (req,res,next) => {` |
| GET | `/login` | HTML / action | [src/routes/auth.js:43](../src/routes/auth.js) | `router.get('/login',(req,res)=>{` |
| GET | `/signup` | HTML / action | [src/routes/auth.js:47](../src/routes/auth.js) | `router.get('/signup',(req,res)=>{` |
| POST | `/auth/signup` | HTML / action | [src/routes/auth.js:51](../src/routes/auth.js) | `router.post('/auth/signup',attemptLimit,async(req,res,next)=>{` |
| GET | `/verify-email` | HTML / action | [src/routes/auth.js:72](../src/routes/auth.js) | `router.get('/verify-email',(req,res)=>showCode(req,res));` |
| GET | `/request-verification` | HTML / action | [src/routes/auth.js:73](../src/routes/auth.js) | `router.get('/request-verification',(_req,res)=>res.redirect('/verify-email'));` |
| POST | `/auth/verify-email` | HTML / action | [src/routes/auth.js:74](../src/routes/auth.js) | `router.post('/auth/verify-email',codeLimit,async(req,res,next)=>{` |
| POST | `/auth/resend-verification` | HTML / action | [src/routes/auth.js:81](../src/routes/auth.js) | `router.post('/auth/resend-verification',codeLimit,async(req,res)=>{` |
| POST | `/auth/login` | HTML / action | [src/routes/auth.js:85](../src/routes/auth.js) | `router.post('/auth/login',attemptLimit,async(req,res,next)=>{` |
| GET | `/auth/google` | HTML / action | [src/routes/auth.js:105](../src/routes/auth.js) | `router.get('/auth/google',(req,res,next)=>{` |
| GET | `/auth/google/callback` | HTML / action | [src/routes/auth.js:109](../src/routes/auth.js) | `router.get('/auth/google/callback',(req,res,next)=>{` |
| GET | `/auth/google/link` | HTML / action | [src/routes/auth.js:126](../src/routes/auth.js) | `router.get('/auth/google/link',(req,res)=>showLink(req,res));` |
| POST | `/auth/google/link` | HTML / action | [src/routes/auth.js:127](../src/routes/auth.js) | `router.post('/auth/google/link',attemptLimit,async(req,res,next)=>{` |
| GET | `/forgot-password` | HTML / action | [src/routes/auth.js:140](../src/routes/auth.js) | `router.get('/forgot-password',(_req,res)=>res.render('auth/request-link',{title:'Reset your password',active:'',purpose:'reset',flash:null}));` |
| POST | `/auth/forgot-password` | HTML / action | [src/routes/auth.js:141](../src/routes/auth.js) | `router.post('/auth/forgot-password',resetLimit,async(req,res)=>{` |
| GET | `/reset-password` | HTML / action | [src/routes/auth.js:147](../src/routes/auth.js) | `router.get('/reset-password',async(req,res)=>showReset(req,res,await security.inspect(req.query.token,'reset')?null:'This link is invalid or expired. Request another email.'));` |
| POST | `/auth/reset-password` | HTML / action | [src/routes/auth.js:148](../src/routes/auth.js) | `router.post('/auth/reset-password',resetLimit,async(req,res)=>{` |
| GET | `/account/password` | HTML / action | [src/routes/auth.js:153](../src/routes/auth.js) | `router.get('/account/password',(req,res)=>{` |
| POST | `/account/password` | HTML / action | [src/routes/auth.js:158](../src/routes/auth.js) | `router.post('/account/password',attemptLimit,async(req,res,next)=>{` |
| POST | `/logout` | HTML / action | [src/routes/auth.js:175](../src/routes/auth.js) | `router.post('/logout',(req,res,next)=>req.logout(error=>{` |
| GET | `/admin/notifications` | HTML / action | [src/routes/email-notifications.js:8](../src/routes/email-notifications.js) | `router.get('/admin/notifications', requireAdmin, async (req, res) => res.render('admin/notifications', {` |
| POST | `/admin/notifications/:id/retry` | HTML / action | [src/routes/email-notifications.js:12](../src/routes/email-notifications.js) | `router.post('/admin/notifications/:id/retry', requireAdmin, rateLimit({windowMs:10*60*1000,limit:15,keyGenerator:req=>String(req.user.id),standardHeaders:'draft-8',legacyHeaders:false}), async (req, res) => {` |
| GET | `/emergency` | HTML / action | [src/routes/emergencies.js:12](../src/routes/emergencies.js) | `router.get('/emergency', requireStudent, (req, res) => renderForm(req, res));` |
| POST | `/emergency/reports` | HTML / action | [src/routes/emergencies.js:13](../src/routes/emergencies.js) | `router.post('/emergency/reports', requireStudent, rateLimit({ windowMs: 10 * 60 * 1000, limit: 20,` |
| GET | `/emergency/reports/:id` | HTML / action | [src/routes/emergencies.js:24](../src/routes/emergencies.js) | `router.get('/emergency/reports/:id', requireStudent, async (req, res) => res.render('emergency/detail', {` |
| GET | `/security` | HTML / action | [src/routes/emergencies.js:27](../src/routes/emergencies.js) | `router.get('/security', requireSecurity, async (req, res) => res.render('emergency/security', {` |
| GET | `/security/reports/:id` | HTML / action | [src/routes/emergencies.js:30](../src/routes/emergencies.js) | `router.get('/security/reports/:id', requireSecurity, async (req, res) => res.render('emergency/detail', {` |
| POST | `/security/reports/:id/status` | HTML / action | [src/routes/emergencies.js:33](../src/routes/emergencies.js) | `router.post('/security/reports/:id/status', requireSecurity, async (req, res) => {` |
| POST | `/security/reports/:id/respond` | HTML / action | [src/routes/emergencies.js:39](../src/routes/emergencies.js) | `router.post('/security/reports/:id/respond', requireSecurity, async (req, res) => {` |
| GET | `/api/emergencies` | JSON API | [src/routes/emergencies.js:45](../src/routes/emergencies.js) | `router.get('/api/emergencies', requireAuth, async (req, res) => res.json(await store.list(req.user, { history: req.query.history === '1', page: req.query.page })));` |
| GET | `/api/emergencies/:id` | JSON API | [src/routes/emergencies.js:46](../src/routes/emergencies.js) | `router.get('/api/emergencies/:id', requireAuth, async (req, res) => res.json({ report: await store.detail(req.user, req.params.id) }));` |
| GET | `/admin/emergency-settings` | HTML / action | [src/routes/emergencies.js:47](../src/routes/emergencies.js) | `router.get('/admin/emergency-settings', requireAdmin, async (_req, res) => res.render('emergency/settings', {` |
| POST | `/admin/emergency-settings` | HTML / action | [src/routes/emergencies.js:50](../src/routes/emergencies.js) | `router.post('/admin/emergency-settings', requireAdmin, async (req, res) => {` |
| GET | `/notifications` | HTML / action | [src/routes/notifications.js:10](../src/routes/notifications.js) | `router.get('/notifications', requireNotifications, async (req, res) => {` |
| GET | `/api/notifications/unread` | JSON API | [src/routes/notifications.js:13](../src/routes/notifications.js) | `router.get('/api/notifications/unread', requireNotifications, async (req, res) => {` |
| POST | `/notifications/read-all` | HTML / action | [src/routes/notifications.js:16](../src/routes/notifications.js) | `router.post('/notifications/read-all', requireNotifications, async (req, res) => {` |
| POST | `/notifications/:id/read` | HTML / action | [src/routes/notifications.js:20](../src/routes/notifications.js) | `router.post('/notifications/:id/read', requireNotifications, async (req, res) => {` |
| GET | `/` | HTML / action | [src/routes/pages.js:33](../src/routes/pages.js) | `router.get('/', (req, res) => res.redirect(req.user ? (req.user.role === 'admin' ? '/admin' : req.user.role === 'security' ? '/security' : '/dashboard') : '/login'));` |
| GET | `/dashboard` | HTML / action | [src/routes/pages.js:34](../src/routes/pages.js) | `router.get('/dashboard', requireStudent, async (req, res) => {` |
| GET | `/feedback/new` | HTML / action | [src/routes/pages.js:41](../src/routes/pages.js) | `router.get('/feedback/new', requireStudent, async (req,res) => {` |
| POST | `/feedback` | HTML / action | [src/routes/pages.js:44](../src/routes/pages.js) | `router.post('/feedback', requireStudent, upload, async (req,res,next) => {` |
| GET | `/feedback` | HTML / action | [src/routes/pages.js:71](../src/routes/pages.js) | `router.get('/feedback', requireStudent, async (req,res) => {` |
| GET | `/feedback/:id` | HTML / action | [src/routes/pages.js:75](../src/routes/pages.js) | `router.get('/feedback/:id', requireStudent, async (req,res) => {` |
| GET | `/attachments/:id` | HTML / action | [src/routes/pages.js:78](../src/routes/pages.js) | `router.get('/attachments/:id', requireAuth, async (req,res) => {` |
| GET | `/community` | HTML / action | [src/routes/pages.js:95](../src/routes/pages.js) | `router.get('/community', requireAuth, async (req,res) => {` |
| GET | `/community/:id` | HTML / action | [src/routes/pages.js:101](../src/routes/pages.js) | `router.get('/community/:id', requireAuth, async (req,res) => {` |
| POST | `/community/:id/reaction` | HTML / action | [src/routes/pages.js:109](../src/routes/pages.js) | `router.post('/community/:id/reaction', requireStudent, async (req,res) => {` |
| POST | `/community/:id/comments` | HTML / action | [src/routes/pages.js:117](../src/routes/pages.js) | `router.post('/community/:id/comments', requireStudent, commentLimit, async (req,res) => {` |
| POST | `/community/:id/comments/:commentId/edit` | HTML / action | [src/routes/pages.js:121](../src/routes/pages.js) | `router.post('/community/:id/comments/:commentId/edit',requireStudent,commentLimit,async(req,res)=>{` |
| POST | `/community/:id/comments/:commentId/report` | HTML / action | [src/routes/pages.js:125](../src/routes/pages.js) | `router.post('/community/:id/comments/:commentId/report',requireStudent,reportLimit,async(req,res)=>{` |
| GET | `/aizen` | HTML / action | [src/routes/pages.js:129](../src/routes/pages.js) | `router.get('/aizen', requireStudent, (_req,res) => res.redirect('/professor'));` |
| GET | `/professor` | HTML / action | [src/routes/pages.js:130](../src/routes/pages.js) | `router.get('/professor', requireStudent, (req,res) => res.render('student/professor', {` |
| POST | `/api/professor` | JSON API | [src/routes/pages.js:132](../src/routes/pages.js) | `router.post(['/api/professor','/api/aizen'], requireStudent, professorLimiter, async (req,res) => {` |
| POST | `/api/aizen` | JSON API | [src/routes/pages.js:132](../src/routes/pages.js) | `router.post(['/api/professor','/api/aizen'], requireStudent, professorLimiter, async (req,res) => {` |
| GET | `/admin` | HTML / action | [src/routes/pages.js:136](../src/routes/pages.js) | `router.get('/admin', requireAdmin, async (req,res) => {` |
| GET | `/admin/feedback` | HTML / action | [src/routes/pages.js:145](../src/routes/pages.js) | `router.get('/admin/feedback',requireAdmin,async (req,res) => {` |
| GET | `/admin/feedback/:id` | HTML / action | [src/routes/pages.js:162](../src/routes/pages.js) | `router.get('/admin/feedback/:id',requireAdmin,async (req,res) => showFeedbackUpdate(res,await privateDetail(req)));` |
| POST | `/admin/feedback/:id/status` | HTML / action | [src/routes/pages.js:181](../src/routes/pages.js) | `router.post('/admin/feedback/:id/status',requireAdmin,approveFeedbackUpdate);` |
| POST | `/admin/feedback/:id/response` | HTML / action | [src/routes/pages.js:183](../src/routes/pages.js) | `router.post('/admin/feedback/:id/response',requireAdmin,async (req,res) => {` |
| POST | `/admin/feedback/:id/publish` | HTML / action | [src/routes/pages.js:188](../src/routes/pages.js) | `router.post('/admin/feedback/:id/publish',requireAdmin,async (req,res) => {` |
| GET | `/admin/comments` | HTML / action | [src/routes/pages.js:196](../src/routes/pages.js) | `router.get('/admin/comments',requireAdmin,async (req,res) => res.render('admin/comments',{` |
| POST | `/admin/comments/:id/moderate` | HTML / action | [src/routes/pages.js:199](../src/routes/pages.js) | `router.post('/admin/comments/:id/moderate',requireAdmin,async (req,res) => {` |
| GET | `/admin/categories` | HTML / action | [src/routes/pages.js:208](../src/routes/pages.js) | `router.get('/admin/categories',requireAdmin,async (req,res) => res.render('admin/categories',{` |
| POST | `/admin/categories` | HTML / action | [src/routes/pages.js:210](../src/routes/pages.js) | `router.post('/admin/categories',requireAdmin,async (req,res) => {` |
| GET | `/admin/analytics` | HTML / action | [src/routes/pages.js:217](../src/routes/pages.js) | `router.get('/admin/analytics',requireAdmin,async (req,res) => {` |
| GET | `/contact` | HTML / action | [src/routes/support.js:23](../src/routes/support.js) | `router.get('/contact',requireStudent,async(req,res)=>{` |
| POST | `/contact` | HTML / action | [src/routes/support.js:29](../src/routes/support.js) | `router.post('/contact',requireStudent,submissions,async(req,res,next)=>{` |
| GET | `/contact/:id` | HTML / action | [src/routes/support.js:40](../src/routes/support.js) | `router.get('/contact/:id',requireStudent,(req,res)=>showConversation(req,res));` |
| GET | `/admin/contact` | HTML / action | [src/routes/support.js:41](../src/routes/support.js) | `router.get('/admin/contact',requireAdmin,async(req,res)=>{` |
| GET | `/admin/contact/:id` | HTML / action | [src/routes/support.js:46](../src/routes/support.js) | `router.get('/admin/contact/:id',requireAdmin,(req,res)=>showConversation(req,res,true));` |
| POST | `/contact/:id/reply` | HTML / action | [src/routes/support.js:53](../src/routes/support.js) | `router.post('/contact/:id/reply',requireStudent,replies,reply());` |
| POST | `/admin/contact/:id/reply` | HTML / action | [src/routes/support.js:54](../src/routes/support.js) | `router.post('/admin/contact/:id/reply',requireAdmin,replies,reply(true));` |
| POST | `/admin/contact/:id/status` | HTML / action | [src/routes/support.js:55](../src/routes/support.js) | `router.post('/admin/contact/:id/status',requireAdmin,replies,async(req,res,next)=>{` |
| USE | `/transparency` | Middleware mount | [src/routes/transparency.js:11](../src/routes/transparency.js) | `router.use(['/transparency', '/admin/transparency'], requireAuth);` |
| USE | `/admin/transparency` | Middleware mount | [src/routes/transparency.js:11](../src/routes/transparency.js) | `router.use(['/transparency', '/admin/transparency'], requireAuth);` |
| USE | `/admin/transparency` | Middleware mount | [src/routes/transparency.js:12](../src/routes/transparency.js) | `router.use('/admin/transparency', requireAdmin);` |
| USE | `/transparency` | Middleware mount | [src/routes/transparency.js:13](../src/routes/transparency.js) | `router.use(['/transparency', '/admin/transparency'], (_req, res, next) => { res.locals.active = 'transparency'; res.locals.progressOptions = PROGRESS; next(); });` |
| USE | `/admin/transparency` | Middleware mount | [src/routes/transparency.js:13](../src/routes/transparency.js) | `router.use(['/transparency', '/admin/transparency'], (_req, res, next) => { res.locals.active = 'transparency'; res.locals.progressOptions = PROGRESS; next(); });` |
| GET | `/transparency` | HTML / action | [src/routes/transparency.js:17](../src/routes/transparency.js) | `router.get('/transparency', async (req, res) => {` |
| GET | `/transparency/:id/evidence` | HTML / action | [src/routes/transparency.js:23](../src/routes/transparency.js) | `router.get('/transparency/:id/evidence', async (req, res) => {` |
| GET | `/transparency/:id` | HTML / action | [src/routes/transparency.js:28](../src/routes/transparency.js) | `router.get('/transparency/:id', async (req, res) => {` |
| GET | `/admin/transparency` | HTML / action | [src/routes/transparency.js:31](../src/routes/transparency.js) | `router.get('/admin/transparency', async (req, res) => {` |
| GET | `/admin/transparency/new` | HTML / action | [src/routes/transparency.js:40](../src/routes/transparency.js) | `router.get('/admin/transparency/new', async (req, res) => {` |
| GET | `/admin/transparency/:id/edit` | HTML / action | [src/routes/transparency.js:52](../src/routes/transparency.js) | `router.get('/admin/transparency/:id/edit', async (req, res) => editor(res, await store.detail(reportId(req), true)));` |
| POST | `/admin/transparency` | HTML / action | [src/routes/transparency.js:67](../src/routes/transparency.js) | `router.post('/admin/transparency', evidenceUpload, save);` |
| POST | `/admin/transparency/:id/save` | HTML / action | [src/routes/transparency.js:68](../src/routes/transparency.js) | `router.post('/admin/transparency/:id/save', evidenceUpload, save);` |
| GET | `/admin/transparency/:id/preview` | HTML / action | [src/routes/transparency.js:69](../src/routes/transparency.js) | `router.get('/admin/transparency/:id/preview', async (req, res) => {` |
| POST | `/admin/transparency/:id/publish` | HTML / action | [src/routes/transparency.js:72](../src/routes/transparency.js) | `router.post('/admin/transparency/:id/publish', async (req, res) => {` |
| POST | `/admin/transparency/:id/unpublish` | HTML / action | [src/routes/transparency.js:80](../src/routes/transparency.js) | `router.post('/admin/transparency/:id/unpublish', async (req, res) => {` |

Static GET mounts: `/css`, `/js`, `/images`. Socket.IO transport is attached by src/services/emergency-realtime.js at `/socket.io`; it requires a valid session and CSRF handshake for events. There is no static mount for /defense or /uploads.
