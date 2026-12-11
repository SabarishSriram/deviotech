# Test checklist

Run through this once on the live site (https://devvytech.in) before your first real student. Tick each box only if what you saw matches "Expected".

Use a test email you can open (Gmail), a phone number you can receive calls on, and a GitHub account that isn't `devvytech`.

If something fails, note the page and what you saw instead, then fix or report it.

## Before you start

- [ ] Open https://devvytech.in and confirm it loads over HTTPS.
- [ ] Keep these open in other tabs: Supabase (Table Editor → `applications`), your email inbox, and https://github.com/devvytech (signed in).

## 1. Public site

- [ ] Home page loads. The hero card says "Sample certificate" with `DEVVY-2026-0001`.
- [ ] Click **Verify** on that card. Expected: `/verify` shows "Verified · Sample", the name "Sample Student (Demo)", track Full-Stack, project "Job application tracker", issued 15 Nov 2026.
- [ ] On `/verify`, enter `DEVVY-2026-0001` by hand. Expected: the same result.
- [ ] Enter `DEVVY-2026-9999`. Expected: a "not found" message, no crash.
- [ ] Open `/tracks/full-stack`. Expected: the track page loads with weeks and projects.
- [ ] Open `/legal/privacy` and `/legal/terms`. Expected: both show "Effective date: 5 December 2026". Terms has a section "4. Refund and Cancellation Policy".
- [ ] Switch between light and dark mode using the toggle in the header. Expected: text stays readable on both.

## 2. Applying

- [ ] Open `/apply`. Expected: the phone field is labelled "Phone number" with the hint "We'll call you to schedule your 1:1 session."
- [ ] Enter a phone number like `12345`. Expected: an error under the field; the form does not submit.
- [ ] Fill the form with a new email and a real GitHub username, leave the referral code empty, and submit. Expected: a success toast and the `/apply/success` page.
- [ ] Email: an email from Devvy Tech arrives within a minute, not in spam. It contains your portal login (email and a temporary password).
- [ ] Submit the form again with the same email. Expected: an error under the Email field saying you've already applied.
- [ ] Open `/apply?ref=WRONGCODE`. Expected: the code box is filled and says "That referral code isn't valid."

## 3. Student portal (as the test student)

- [ ] Open `/portal`, log in with the emailed email and temporary password. Expected: a dialog asking you to set your own password, with the portal blurred behind it.
- [ ] Set a new password. Expected: the dialog closes and the portal appears.
- [ ] Log out and log in again with the new password. Expected: no password dialog this time.
- [ ] Portal shows: your first name, your track, and "Next step: We'll call you to schedule your free 1:1 session."
- [ ] Progress list shows "Now" beside "1:1 session".
- [ ] Docs card shows the four "Getting started" pages (Welcome, 1. Setup, 2. How we work, 3. Environment & secrets) unlocked, and everything else with a lock icon.
- [ ] Open a locked page such as "Week 1". Expected: you can't read it.
- [ ] In "1. Setup", tick a "Mark as done" step, reload the page. Expected: the tick is still there.
- [ ] Log in with a wrong password. Expected: an error message, no access.
- [ ] While logged in as a student, open `/admin`. Expected: redirected to the admin login page.

## 4. Admin

- [ ] Open `/admin/login`, enter a wrong password. Expected: "Wrong username or password."
- [ ] Log in with the right details. Expected: the Applications tab with six stat cards.
- [ ] The test application appears in the table, newest first, with a green dot (portal login created).
- [ ] Search for the test student's name. Expected: only that row. Clear works.
- [ ] Filter by status and by track. Expected: the table narrows correctly.
- [ ] Change the status from the row's dropdown to "1:1 booked". Reload. Expected: still "1:1 booked".
- [ ] Click **Export CSV**. Expected: a file downloads containing the test student's row.
- [ ] Open the application page (click the name). Expected: contact details, Price (₹499), Status, Project, Payment, and Student portal login sections.
- [ ] **Tracks** tab: nine track cards. Open one and view the Setup guide and a project doc.
- [ ] **Referrals** tab: create a code, for example owner "Test", discount 49, reward 20. Expected: it appears in the list.
- [ ] In an incognito window (not signed in as admin), open `/apply?ref=YOURCODE`. Expected: the code box is filled and says "₹49 off… you'll pay ₹450".
- [ ] **Log out** button works.

## 5. Payments tab (new)

- [ ] The admin top bar shows **Payments**, next to Applications.
- [ ] The UPI ID box is filled with `vbsabarishsriram-2@okaxis`.
- [ ] Select the test student (status "1:1 booked"). Expected: "Amount to collect ₹499" (or ₹450 if they used the referral code), and a QR code.
- [ ] Click **Copy payment link**. Paste it somewhere. Expected: it starts with `upi://pay?pa=vbsabarishsriram-2@okaxis` and has `am=499.00`.
- [ ] Scan the QR with Google Pay or PhonePe. Expected: payee name "Devvy Tech" and the exact amount, before you pay. Cancel.
- [ ] Replace the UPI ID with `abc`. Expected: a warning that it isn't a valid UPI ID and no QR.
- [ ] Put the correct UPI ID back.
- [ ] Pay ₹499 for real, then check your own bank app that the money arrived.
- [ ] Enter the UPI reference from your bank app and click **Record ₹499 payment**. Expected: status becomes "Paid", and a record appears with today's date, ₹499 and the reference.
- [ ] The "Collected" stat went up by ₹499, and the amber "no UPI reference" warning is gone.
- [ ] The test student now shows no QR (payment received).
- [ ] On the student's application page, the Payment section shows the same record, and **Show payment QR** opens the Payments tab with that student selected.
- [ ] Make a second test student "Paid" using only the status dropdown. Expected: a record with date and amount, the reference shows "not recorded yet", and the Payments tab shows "1 paid student has no UPI reference recorded".
- [ ] Click **Correct the reference** (or **Save reference**), type a reference, save. Expected: the warning disappears.

## 6. Docs a paying student sees

- [ ] In admin, set the test student's status to "Building" and choose a project. Log in as that student.
- [ ] Expected: "Start here" and "Week 1" to "Week 4" are now unlocked.
- [ ] In Setup → "Add your mentor to the repository", the username shown is `devvytech`.
- [ ] In "2. How we work" → "Email your mentor the link", the address shown is `hello@devvytech.in`.
- [ ] In Welcome → "When you're stuck", the address shown is `hello@devvytech.in`.
- [ ] For the UI/UX track, the Figma share screenshot shows `hello@devvytech.in`.

## 7. Email and GitHub

- [ ] Reply to the "We got your application" email. Expected: it arrives at `hello@devvytech.in`.
- [ ] From a private test repository owned by another account, invite `devvytech` as a collaborator. Accept the invite from the `devvytech` account.
- [ ] Open a pull request in that repository and request a review from `devvytech`. Expected: a GitHub notification email arrives.
- [ ] Comment on the pull request, then approve it. Expected: both work.
- [ ] Email `hello@devvytech.in` with the subject `[Full-Stack] PR ready for review` and the link. Expected: it arrives.

## 8. Phone-sized screen

- [ ] Open the home page, `/apply` and `/portal` on a phone (or a narrow browser window).
- [ ] Expected: nothing is cut off; the header and buttons are usable; the admin Payments tab shows the list and the QR stacked.

## Known oddities (not bugs to report)

- The footer (with Privacy, Terms and Contact links) appears only on the home page.
- The Welcome doc's sidebar picture omits "Build with AI" and "Week 4".
- The progress list looks the same for "Paid" and "Building", and shows "Now" on step 2 for a rejected application.
- There is no "Forgot password" link on the portal login page.
- Certificates can't be issued yet, and `/verify` reads a built-in list.

## Clean up after testing

- [ ] Delete the test applications in Supabase → Table Editor → `applications`.
- [ ] Delete the matching test users in Supabase → Authentication → Users.
- [ ] Delete the test referral code in the admin Referrals tab.
- [ ] Delete or archive the test repository on GitHub, and remove `devvytech` from its collaborators.
