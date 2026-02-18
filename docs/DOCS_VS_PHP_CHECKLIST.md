# Docs (GitHub Pages) vs PHP — Verification Checklist

This checklist verifies that the static docs match the PHP player flow for the GitHub Pages demo.

---

## ✅ MATCHES (Aligned)

### Home Page (index.html ↔ home.php)
- [x] Hero section with video slider
- [x] Video order: Hero Video 2 → Dashboard Video → Hero Video 1
- [x] Hero CTAs: Player Login, Create Account (no Agent Portal)
- [x] Trust badges (Secure, Fair Play, Licensed, Protected)
- [x] Payment methods icons (Visa, Mastercard, PayPal, etc.)
- [x] Live ticker
- [x] Popular Sweepstakes grid (14 games) with preview modal
- [x] Testimonials slider with arrows (responsive)
- [x] Why Easy Play section
- [x] Ready to Participate section
- [x] Footer links (FAQ, Terms, Privacy, Responsible Gambling)
- [x] Nav: Player Login, Create Account, FAQ, Terms, Responsible Gambling

### Login (player-login.html ↔ player_login.php)
- [x] Same layout: auth-card, auth-form-group, auth-btn
- [x] Username, Password, Forgot link
- [x] "Enter Easy Play" button
- [x] Coin burst animation on submit (preview)
- [x] Create Account link
- [x] Auth header with same nav

### Register (register.html ↔ register.php)
- [x] Same layout: auth-card, auth-form-group
- [x] Username, Full Name, Email, Password, Confirm Password
- [x] Password rules with live validation (met/unmet)
- [x] Form hint for email (payouts)
- [x] Create Account button
- [x] Log in link

### Player Dashboard (player-dashboard.html ↔ my_games.php)
- [x] Header: logo, wallet ($0.00), user dropdown
- [x] Dashboard video (Dashboard Video.mp4)
- [x] "My Games" title
- [x] Find your favorite game search + Add new game
- [x] Game cards grid (8 initial + Add card)
- [x] Game card: thumb, name, balance ($0.00), Refresh, Game ID, Safe, Password, Add/Withdraw Credits, Play Now
- [x] Play Now links to external game URLs (same as PHP GAME_URLS)
- [x] Add Game modal
- [x] Wallets modal (Purchase, Cashout)
- [x] Low Balance modal
- [x] Add Credits modal
- [x] Withdraw Credits modal
- [x] Purchase modal (2-step flow)
- [x] Cashout modal (multi-step flow)
- [x] Bottom bar: Purchase, Cashout
- [x] Chat support FAB (WhatsApp, Telegram, Messenger)

### Responsive / Mobile
- [x] Testimonial arrows responsive
- [x] Dashboard video spacing from navbar on mobile
- [x] Purchase/Cashout modals mobile-friendly
- [x] Header and bottom bar icons scaled down on mobile
- [x] Player main padding for bottom bar clearance

---

## ⚠️ EXPECTED DIFFERENCES (Static Demo Limitations)

| Feature | PHP | Docs |
|---------|-----|------|
| Form submission | POST to PHP, real auth | GET to player-dashboard.html (demo) |
| Wallet balance | From database | Hardcoded $0.00 |
| Game balances | From database | Hardcoded $0.00 |
| Play Now | game_launcher.php → redirect | Direct link to game URL |
| Purchase/Cashout | Real payment flow | Modal opens, no backend |
| Add Credits / Withdraw | API calls | Alert demo |
| Forgot password | player_forgot_password.php | Links to index.html |
| FAQ, Terms, Privacy | faq.php, terms.php, privacy.php | Links to index.html |
| Ticker | Random PHP-generated | Static sample data |

---

## 📋 PRE-UPLOAD CHECKLIST

Before pushing to GitHub:

1. [ ] Run `.\copy-assets.ps1` from docs folder
2. [ ] Ensure `assets/games/` has: Hero Video 1.mp4, Hero Video 2.mp4, Dashboard Video.mp4
3. [ ] Ensure game images exist (or placeholders work)
4. [ ] Test on mobile viewport (Chrome DevTools)
5. [ ] GitHub Pages: Settings → Pages → Source: main, Folder: /docs

---

## FILES TO INCLUDE

- docs/index.html
- docs/player-login.html
- docs/register.html
- docs/player-dashboard.html
- docs/css/*.css
- docs/assets/js/player-dashboard.js
- docs/assets/images/payment/*.svg
- docs/assets/games/*.mp4, *.png, *.jpg
