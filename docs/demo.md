# Demo Walkthrough (3 Minutes)

## 1. Open the Showcase
Open `index.html` directly in any modern browser (or visit the live GitHub Pages URL). Both **Operations Portal** and **ABC Mobile** run live side-by-side and share `localStorage`.

## 2. Test the Logged-in Mobile Banking App
- Demo credentials: **`0912345678`** / **`AbcBank@2026`**
- Tap the eye icon on the 3D card to reveal masked balance/account number; tap the card body to flip 180° to view CVV and copy account number.
- Try **Nạp tiền** or **Chuyển tiền** to see the top push notification banner and live balance tween.
- Switch tabs along the bottom bar: **Tiết kiệm** (create/fund/withdraw pots), **Thống kê** (external cashflow excluding internal pot moves + transaction receipts), **Cá nhân** (virtual card, daily eKYC limit, trusted devices, **Settings** gear).

## 3. Test End-to-End Mobile ↔ Portal Synchronization
1. Open `mobile.html` and `website.html` in two browser tabs.
2. In `mobile.html`, click **Mở tài khoản ngay**, complete OTP (click the SMS banner to auto-fill), capture CCCD, and enter CCCD **`001088045122`** (or tick *Chuyển thẩm định thủ công*) before submitting.
3. Switch to `website.html`: a realtime toast appears and the new application sits at the top of **Hàng đợi thẩm định**.
4. Open the case (or press `Ctrl+K` to jump to it), inspect the **Consolidated Risk Score** and **Document Inspector**, then press **`A`** to approve.
5. Switch back to `mobile.html`: a push notification slides in with the newly issued `1019xxxxxx` account number.
