# Dashboard Redesign Plan — playplayplay.online Style (No Sportsbook)

Step-by-step plan to evolve lotus_project toward the per-game account model with self-service purchase flow.

---

## Phase 1: Database & Backend Foundation

### Step 1.1 — Create `player_game_accounts` table
Each player gets one account per game (Ultra Panda, Vblink, Juwa, etc.) with its own balance and credentials.

```sql
CREATE TABLE player_game_accounts (
    id SERIAL PRIMARY KEY,
    player_id INT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    game_id INT NOT NULL,
    game_account_id VARCHAR(100) NOT NULL,   -- e.g. "cjleeup2845", "FK_Cjlee537"
    balance DECIMAL(12, 2) DEFAULT 0,
    safe_balance DECIMAL(12, 2) DEFAULT 0,
    password_hash VARCHAR(255),             -- optional, for games that need it
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(player_id, game_id)
);
CREATE INDEX idx_pga_player ON player_game_accounts(player_id);
CREATE INDEX idx_pga_game ON player_game_accounts(game_id);
```

### Step 1.2 — Add `sweepstakes_balance` to players (optional)
If we keep a central "Sweepstakes" balance for purchases (like playplayplay), add:

```sql
ALTER TABLE players ADD COLUMN IF NOT EXISTS sweepstakes_balance DECIMAL(12, 2) DEFAULT 0;
```

- **Sweepstakes balance** = funds available to add credits to games
- **Per-game balance** = credits inside each game

### Step 1.3 — Auto-provision game accounts on first access
When a player first visits "My Games" or registers, create `player_game_accounts` rows for all games. Generate `game_account_id` from `username + game_code` (e.g. `cjlee` + `up` → `cjleeup2845`).

### Step 1.4 — Update `game_sessions` for per-game balance
`launch_game` should check the **game's** balance instead of `wallet_balance`. Add `game_account_id` to `game_sessions` if needed for tracking.

---

## Phase 2: Layout & Navigation

### Step 2.1 — Add left sidebar layout
Create a shared layout component (e.g. `includes/player_layout.php`) with:

- **Sidebar items:** Sweepstakes, Purchase, Cashout, Transfer Funds, Games, Market
- Collapsible on mobile (hamburger menu)
- Active state for current page

### Step 2.2 — Update header
- Logo (left)
- **Sweepstakes balance** with dropdown (center) — shows `$balance`
- Wallet icon
- Username with dropdown (right)

### Step 2.3 — New routes/pages
| Route | Purpose |
|-------|---------|
| `my_games.php` | Main dashboard — per-game cards (default after login) |
| `purchase.php` or modal | Purchase flow |
| `cashout.php` or modal | Withdraw flow |
| `transfer_funds.php` | Transfer between games or to sweepstakes |
| `games.php` | Browse all games (optional, if different from My Games) |
| `market.php` | Marketplace (diamonds, rewards, etc.) — can be placeholder |

---

## Phase 3: My Games Page (Per-Game Cards)

### Step 3.1 — Game card structure
Each card shows:

| Field | Source |
|-------|--------|
| Game icon + name | From `$game_images` / `$game_info` |
| Status | `active` from `player_game_accounts` |
| Balance | `player_game_accounts.balance` |
| Refresh Balance | Button → fetch from API or sync (if provider supports) |
| Game ID | `player_game_accounts.game_account_id` + copy button |
| Safe | `player_game_accounts.safe_balance` |
| Password | `***` + Reset Password button |
| Add Credits | Opens modal |
| Withdraw Credits | Opens modal |
| Play Now | Launches game |

### Step 3.2 — Add Credits flow
1. User clicks "Add Credits" on a game card
2. Check `sweepstakes_balance` (or `wallet_balance` if we keep single wallet)
3. If insufficient → show **LOW BALANCE** modal (Cancel / Purchase)
4. If sufficient → show amount input, confirm, move funds from sweepstakes → game account

### Step 3.3 — Withdraw Credits flow
1. User clicks "Withdraw Credits" on a game card
2. Check `player_game_accounts.balance` for that game
3. If insufficient → show error
4. If sufficient → show amount input, confirm, move funds from game → sweepstakes (or cashout)

---

## Phase 4: Purchase Modal

### Step 4.1 — Purchase flow (2 steps)
1. **Step 1: Payment method** — Choose: Visa/GPay, CashApp, Bitcoin, USDC SOL, etc.
2. **Step 2: Pay** — Amount selection (preset buttons: $15.99, $20.39, …) + manual input (min $15, max $200)

### Step 4.2 — Payment integration (placeholder)
- For MVP: UI only, or redirect to agent contact
- For full: integrate payment provider (Stripe, crypto, etc.)

### Step 4.3 — Purchase success
- Add credits to `sweepstakes_balance` (or `wallet_balance`)
- Log in `transaction_logs`

---

## Phase 5: Modals & UX

### Step 5.1 — LOW BALANCE modal
- Trigger: "Add Credits" when sweepstakes balance insufficient
- Content: Warning icon, "Insufficient funds to add credits. Please make a purchase"
- Buttons: Cancel / Purchase

### Step 5.2 — Add Credits modal (per game)
- Trigger: "Add Credits" when balance sufficient
- Content: Amount input, source = sweepstakes, target = selected game
- Buttons: Cancel / Confirm

### Step 5.3 — Withdraw Credits modal
- Trigger: "Withdraw Credits"
- Content: Amount input, source = game, target = sweepstakes
- Buttons: Cancel / Confirm

### Step 5.4 — Purchase modal
- As described in Phase 4

---

## Phase 6: Transfer Funds

### Step 6.1 — Transfer options
- Sweepstakes ↔ Game
- Game ↔ Game (if applicable)

### Step 6.2 — UI
- Simple form: From (dropdown), To (dropdown), Amount
- Validate balances before transfer

---

## Phase 7: Migration & Cleanup

### Step 7.1 — Migrate existing players
- Run script to create `player_game_accounts` for all existing players
- Option A: Move `wallet_balance` into sweepstakes, games start at 0
- Option B: Distribute `wallet_balance` across games (e.g. equal split)

### Step 7.2 — Update callback/webhook
- If game provider sends balance updates, update `player_game_accounts` for that game instead of `players.wallet_balance`

### Step 7.3 — Deprecate old dashboard
- Redirect `player_dashboard.php` → `my_games.php` or merge into one

---

## Optional: Market & Draw Placeholders

- **Market:** Placeholder page with "Coming soon" or link to external rewards
- **Draw:** Placeholder for monthly/weekly draws (if applicable)

---

## Implementation Order (Recommended)

1. **Step 1.1–1.2** — Schema changes
2. **Step 1.3** — Auto-provision game accounts on login/register
3. **Step 2.1–2.2** — Sidebar + header layout
4. **Step 3.1** — My Games page with per-game cards (read-only for now)
5. **Step 5.1** — LOW BALANCE modal
6. **Step 4.1** — Purchase modal (UI only)
7. **Step 3.2–3.3** — Add/Withdraw Credits (sweepstakes ↔ game)
8. **Step 6** — Transfer Funds
9. **Step 7** — Migration and webhook updates

---

## Files to Create/Modify

| File | Action |
|-----|--------|
| `schema/player_game_accounts.sql` | Create |
| `schema/add_sweepstakes_balance.sql` | Create (optional) |
| `project_black/includes/player_layout.php` | Create (sidebar + header) |
| `project_black/my_games.php` | Create (main dashboard) |
| `project_black/player_dashboard.php` | Redirect or merge |
| `project_black/includes/purchase_modal.php` | Create |
| `project_black/includes/low_balance_modal.php` | Create |
| `project_black/launch_game.php` | Update (check game balance) |
| `project_black/includes/auth_header.php` | Update or replace |
| `includes/callback.php` | Update (per-game balance) |
| `includes/webhook.php` | Update (per-game balance) |

---

## Notes

- **No Sportsbook** — Omitted from sidebar as requested
- **Agent contact** — Can remain as fallback for Purchase (e.g. "Contact agent" option)
