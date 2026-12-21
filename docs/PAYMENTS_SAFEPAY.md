# Payments and finance: Safepay

Part of the backend architecture (`BACKEND_ARCHITECTURE.md`); built in Phase 8.

**Rule:** only capabilities shown in Safepay's official documentation or official SDKs are used. Anything not documented is listed in §9 as an open question for Safepay. It must be answered in writing before the matching code is written.

Sources read on 2026-12-21:

- `safepay-docs.netlify.app`, which is built from `github.com/getsafepay/safepay-docs`. `docs.getsafepay.com` did not resolve when checked.
- The official SDK READMEs: `github.com/getsafepay/safepay-node` (`@sfpy/node-core`), `safepay-python` and `safepay-dotnet`.
- Re-read the live docs and Safepay's Postman reference (`apidocs.getsafepay.com`) at the start of Phase 8. Payment APIs change.

## 1. Accounts, environments and secrets

| Environment | Safepay                                                         | Base URL                             |
| ----------- | --------------------------------------------------------------- | ------------------------------------ |
| development | Emulator only. Function tests use recorded sandbox responses.   | none                                 |
| staging     | **Sandbox** account (separate sign-up, separate keys)           | `https://sandbox.api.getsafepay.com` |
| production  | **Live** merchant account (after Safepay's business onboarding) | `https://api.getsafepay.com`         |

Credentials, kept **only in Google Cloud Secret Manager**: one set per Firebase project, read by functions through `defineSecret`, never in env files, git, apps or logs.

| Secret name              | What it is                                                                                |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `SAFEPAY_PUBLIC_KEY`     | Merchant API key (`sec_…`), sent as `merchant_api_key` when creating a payment            |
| `SAFEPAY_SECRET_KEY`     | Private API secret, sent in the `X-SFPY-MERCHANT-SECRET` header by the server SDK         |
| `SAFEPAY_WEBHOOK_SECRET` | Shared secret of the webhook endpoint (Dashboard → Developers → Endpoints), used for HMAC |

The apps never see any Safepay key. Checkout URLs are created on the server.

## 2. Supported payment methods (what the docs confirm)

| Method in the app (§5.1 item 13) | Safepay support found in the docs                    | Plan                                                                                                                                                  |
| -------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Debit / credit card (3-D Secure) | Yes: hosted checkout (intents `CYBERSOURCE`, `MPGS`) | Phase 8                                                                                                                                               |
| Saved cards                      | Tokenisation and saved cards are documented          | Phase 8, after the exact flow is confirmed against the docs at build time                                                                             |
| Raast                            | Yes (refunds only in full)                           | Shown if enabled on the merchant account                                                                                                              |
| Apple Pay / Google Pay           | Docs pages exist (not yet read in full)              | Confirm in Phase 8; hidden until confirmed (web already hides them, W6)                                                                               |
| JazzCash / Easypaisa             | **Not found in Safepay's docs**                      | **Open (§9 Q1).** Hidden behind Remote Config flags until Safepay confirms. No direct JazzCash or Easypaisa integration without the owner's approval. |
| Dhulai Wallet                    | Internal ledger                                      | Phase 8                                                                                                                                               |
| Cash on delivery                 | Internal                                             | Phase 8 (rider cash and deposits)                                                                                                                     |

Each payment-method row in the apps is driven by a server-sent list (`paymentMethods` read model + Remote Config). Unconfirmed methods disappear without a screen change.

## 3. Checkout flow (card / hosted checkout)

```
App ──(1) orders-checkout {basketId, slot, address, method, idempotencyKey}──► Functions
Functions: price basket on the server (paisa) · hold slot · create order PLACED/awaiting_payment
        ──(2) POST /order/payments/v3/ {merchant_api_key, intent, mode:"payment",
               currency:"PKR", amount:<paisa>, metadata:{source, order_id, payment_id}}──► Safepay
        ◄── tracker token (track_…, state TRACKER_STARTED)
        ──(3) POST /client/passport/v1/token ──► Safepay ◄── short-lived TBT (1 h)
        ──(4) SDK builds the checkout URL (source "mobile" | "hosted", redirect_url, cancel_url)
App ◄── {orderId, checkoutUrl}
App opens checkoutUrl (mobile: in-app WebView; web: redirect). On return the app shows
"Confirming payment…" and listens to orders/{orderId} — it never decides the result itself.
Safepay ──(5) webhook payment.succeeded / payment.failed ──► payments-webhook (HTTPS function)
Functions: verify HMAC · dedupe evt_ · GET /reporter/api/v1/payments/{tracker} (state must be
TRACKER_ENDED and amount/currency/metadata must match) · in one transaction mark payment paid,
post ledger entries, move order to PLACED(paid) · push + email receipt
```

- **Amounts:**
  - Always integer paisa, computed by the server (Rs 1,250 = `125000`, Safepay's lowest denomination).
  - `include_fees` is not used unless the owner decides to pass gateway fees on.
- **The redirect is never trusted.** Safepay documents no signature on the redirect (the old `sig` check was removed). The redirect only tells the app to show the waiting state.
- **If no webhook arrives** within 2 minutes, a Cloud Task calls the status endpoint (`reporter.payments.fetch`). That is the fallback for **server-to-server verification**. It is also used before any manual "mark paid" by Finance, which is audited and needs re-authentication.
- **Abandoned payments:** an unpaid order expires after 30 minutes. A Cloud Task releases the slot hold and marks the payment `expired`. The order moves to `CANCELLED` with reason `payment_not_completed`.
- **Mobile:**
  - Safepay has **no native mobile SDK**. The documented approach is a WebView with `source: "mobile"`, which watches for navigation to `/external/complete` (finished) and `/external/error` (cancelled).
  - Any WebView finish only triggers "Confirming payment…".
  - Uses `react-native-webview`, which is not installed yet. Adding it needs owner approval in Phase 8.
- **Web:** full-page redirect to the hosted checkout, with `redirect_url` back to `/checkout/return?order=…`.

## 4. Webhooks (`payments-webhook`, HTTPS function)

1. **Endpoint:** HTTPS only, on the Cloud Functions URL or `api.dhulai.pk/webhooks/safepay` via Hosting rewrite. TLS 1.2+. Live endpoints must use port 443/8443/8843, as documented.
2. **Raw body:** read before any parsing. Compute HMAC-SHA512 (hex) with `SAFEPAY_WEBHOOK_SECRET` and compare it in constant time with the `X-SFPY-SIGNATURE` header.
   - **The docs disagree** on whether the HMAC covers the raw body or a re-serialised JSON body. Phase 8 confirms this against a sandbox webhook before going live (§9 Q4).
   - A signature mismatch returns 401 and logs nothing from the body.
3. **Dedupe:** the event token (`evt_…`) is the document ID of `webhookEvents/{evt}`, created with `create()`. A duplicate returns 200 and does nothing. Several events can arrive for one tracker.
4. **Replay window:** Safepay's docs show `created_at` in the envelope but **no timestamp header**. Events older than 24 hours are rejected and queued for manual review. The status-endpoint check (step 5) is the real guard.
5. **Verify with Safepay before acting:** fetch the payment by tracker and check `state`, `amount`, `currency` and `metadata.order_id` against our `payments/{id}`.
6. **Act in one Firestore transaction:**
   - payment state change
   - ledger entries
   - order transition through the state machine service
7. **Reply 2xx within 10 s**, as the docs require. Heavy work (receipt email, push) runs in Firestore triggers after the commit.
8. **IP allow-list:** none documented, so none is applied (§9 Q5).
9. **Events handled:** `payment.succeeded`, `payment.failed`, `payment.refunded`, `authorization.succeeded`, `authorization.reversed`, `void.succeeded`. Events for subscriptions (`subscription.*`) are only handled if Club uses Safepay subscriptions (§7).

## 5. Refunds

- **Who:** an admin with `finance` permission, re-authenticated within 10 minutes. Every refund is audit-logged with before and after.
- **How:**
  - `payments-refund {paymentId, amountPaisa, reason, idempotencyKey}` creates `refunds/{id}` with state `requested` in a transaction that checks the remaining refundable amount.
  - It calls the SDK `order.payments.refund({tracker, payload: {currency: "PKR", amount}})`.
  - It waits for `payment.refunded` (or polls the payment state) before marking the refund `succeeded` and posting ledger entries.
- **Documented limits, enforced before calling Safepay:**
  - Partial refunds are allowed while their total stays at or below the amount paid.
  - **Raast payments can only be refunded in full.**
  - Card refunds only within **90 days**.
  - Before the daily settlement cut-off (1:00 PM), Safepay uses a **reversal**; after it, a **refund**.
- **Timeouts:** Safepay says that if a partial refund request times out, check the payment before sending it again. The function never retries blindly. It fetches the payment, compares refunded amounts and then decides.
- **Refund to wallet:** an internal ledger move with no Safepay call (customer's choice where policy allows).
- The refund endpoint path is not shown in the docs read so far, so **only the official SDK call is used** (§9 Q3).

## 6. Wallet and ledger

- **Double-entry ledger** in `ledger/{entryId}`. Each money event writes balanced lines (sum of debits = sum of credits) in the same transaction as the business change. Accounts:
  - `customer_wallet:{uid}`
  - `rider_earnings:{uid}`, `rider_cash:{uid}`
  - `vendor_payable:{vendorId}`
  - `platform_revenue`, `gateway_clearing`, `gateway_fees`
  - `promo_expense`, `referral_expense`, `refunds`
- `wallets/{uid}.balance` and `accounts/{key}.balance` are derived totals, updated in the same transaction. A nightly check sums the ledger and alerts on any difference.
- **Top-up:** a Safepay payment with `metadata.purpose = "wallet_topup"`. The wallet is credited only after the verified webhook.
- **2% cashback (§5.5):** credited when an order is delivered, not when it is paid.
- **Auto top-up:** needs saved-card charging without the customer present. **Only built if Safepay's tokenisation docs confirm merchant-initiated charges (§9 Q6).** Otherwise the setting is hidden.

## 7. Club memberships

Recurring payments use Safepay subscriptions **if** the documented subscription APIs fit monthly and yearly plans with prices set by admin (§9 Q7). Otherwise: a manual renewal, a reminder push 3 days before expiry, and the customer pays again through checkout. Benefits are applied only on the server.

## 8. Payouts and reconciliation

- **Rider earnings and partner payouts** are calculated by functions:
  - Task pay, tips (100% to the rider), the platform fee (default 12%) and commissions.
  - A weekly statement document per rider and per partner.
- **Paying out:**
  - Payouts are **paid outside Safepay** (bank transfer or mobile wallet by Finance) unless Safepay documents a payout API (§9 Q8).
  - Finance marks a payout paid with a reference number, which is audited and needs re-authentication.
  - An idempotency document per payout period stops double payouts.
- **Cash on delivery:**
  - The rider's `rider_cash` balance grows on "Cash received".
  - Finance marks deposits, which moves the cash into `platform_revenue` / `vendor_payable`.
- **Daily reconciliation** (scheduled 02:00 Asia/Karachi):
  - For every payment and refund touched in the last 3 days, fetch the status from Safepay and compare state and amount with our records.
  - Alert Finance (email + admin notification) on any difference.
  - Write `reconciliation/{date}`.
  - A settlement report or export endpoint, if Safepay offers one, is used once confirmed (§9 Q9).
- **Gateway fees:** recorded from Safepay's data if the API returns them, otherwise from the owner's agreed fee rate as an estimate marked "estimated".

## 9. Open questions for Safepay (to be answered before Phase 8 builds the matching part)

| #   | Question                                                                                                               |
| --- | ---------------------------------------------------------------------------------------------------------------------- |
| Q1  | Are JazzCash and Easypaisa wallets available through Safepay checkout for our merchant account? How are they shown?    |
| Q2  | Are Apple Pay and Google Pay available in Pakistan for our account, on hosted checkout and in a WebView?               |
| Q3  | The REST path, request and response for refunds and reversals (we will use the Node SDK either way)                    |
| Q4  | Exactly what the webhook HMAC covers (raw body bytes or a canonical JSON) and the retry schedule for failed deliveries |
| Q5  | Whether webhooks come from fixed IP ranges we can allow-list                                                           |
| Q6  | Whether saved-card tokens support merchant-initiated charges (auto top-up, Club renewals)                              |
| Q7  | Subscription plan setup and limits for monthly and yearly Club plans                                                   |
| Q8  | Whether Safepay offers payouts to bank accounts or wallets                                                             |
| Q9  | Settlement reports: format, timing and API access                                                                      |
| Q10 | Transaction fees per method and settlement period (commercial, from the owner's merchant agreement)                    |

## 10. Tests (Phase 8 definition of done)

- **Signature:** valid, invalid, missing, and a body changed by one byte.
- **Duplicate webhook:** the same `evt_` twice changes nothing.
- **Out-of-order events:** failed after succeeded; refunded before succeeded.
- **Mismatches:** amount, currency or order ID does not match. The payment is held and Finance is alerted.
- **Redirect without a webhook:** the status-check fallback marks the order paid; a redirect alone never does.
- **Idempotent checkout:** the same key twice gives one order and one tracker.
- **Refunds:** partial and full, a Raast partial refund refused, a card refund after 90 days refused, a timeout followed by a status check with no double refund.
- **Ledger:** every scenario's entries balance. Reconciliation flags a seeded mismatch.
- **Sandbox run on staging:** a real card payment, a failed payment and a refund through Safepay's sandbox.
