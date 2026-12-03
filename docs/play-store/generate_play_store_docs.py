#!/usr/bin/env python3
"""Generate Google Play Store listing docs and Privacy Policy as Word (.docx)."""

from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

OUT_DIR = Path(__file__).resolve().parent
TODAY = date.today().strftime("%d %B %Y")

# Fill these before publishing / Play Console submission
COMPANY = "[Your Legal Entity / Company Name]"
SUPPORT_EMAIL = "support@supercampus.app"
PRIVACY_EMAIL = "privacy@supercampus.app"
PRIVACY_URL = "https://[YOUR-DOMAIN]/privacy-policy"
WEBSITE = "https://[YOUR-DOMAIN]"
ADDRESS = "[Registered business address, City, State, PIN, Country]"


def set_doc_defaults(doc: Document) -> None:
    style = doc.styles["Normal"]
    font = style.font
    font.name = "Calibri"
    font.size = Pt(11)
    style.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
    for section in doc.sections:
        section.top_margin = Inches(0.85)
        section.bottom_margin = Inches(0.85)
        section.left_margin = Inches(0.9)
        section.right_margin = Inches(0.9)


def add_title(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.bold = True
    run.font.size = Pt(22)
    run.font.color.rgb = RGBColor(0x1E, 0x3A, 0x8A)


def add_subtitle(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.font.size = Pt(12)
    run.font.color.rgb = RGBColor(0x47, 0x55, 0x69)


def add_h1(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = True
    run.font.size = Pt(14)
    run.font.color.rgb = RGBColor(0x1E, 0x3A, 0x8A)


def add_h2(doc: Document, text: str) -> None:
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = True
    run.font.size = Pt(12)


def add_body(doc: Document, text: str) -> None:
    doc.add_paragraph(text)


def add_bullets(doc: Document, items: list[str]) -> None:
    for item in items:
        doc.add_paragraph(item, style="List Bullet")


def add_table(doc: Document, headers: list[str], rows: list[list[str]]) -> None:
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    for i, h in enumerate(headers):
        cell = table.rows[0].cells[i]
        cell.text = h
        for p in cell.paragraphs:
            for r in p.runs:
                r.bold = True
    for r_i, row in enumerate(rows):
        for c_i, val in enumerate(row):
            table.rows[r_i + 1].cells[c_i].text = val
    doc.add_paragraph()


def build_listing_doc() -> Path:
    doc = Document()
    set_doc_defaults(doc)

    add_title(doc, "SUPERCAMPUS")
    add_subtitle(doc, "Google Play Store Listing & Submission Documentation")
    add_subtitle(doc, f"Package: com.supercampus.app  |  Version: 1.0.0  |  Prepared: {TODAY}")
    doc.add_paragraph()

    add_h1(doc, "1. Purpose of this document")
    add_body(
        doc,
        "This document contains the store listing copy, content rating guidance, Data safety "
        "answers, permissions summary, and submission checklist needed to publish SuperCampus "
        "on Google Play. Values marked in square brackets must be filled with your legal entity "
        "details before Console submission.",
    )

    add_h1(doc, "2. App identity")
    add_table(
        doc,
        ["Field", "Value"],
        [
            ["App name (max 30 chars)", "SuperCampus"],
            ["Package name", "com.supercampus.app"],
            ["Default language", "English (United States) — en-US"],
            ["App category", "Education"],
            ["Tags (optional)", "campus, college, students, education, university"],
            ["Developer name", COMPANY],
            ["Contact email", SUPPORT_EMAIL],
            ["Website", WEBSITE],
            ["Privacy policy URL (required)", PRIVACY_URL],
            ["Phone (optional)", "[Support phone]"],
            ["Physical address", ADDRESS],
        ],
    )

    add_h1(doc, "3. Store listing text")
    add_h2(doc, "3.1 Short description (max 80 characters)")
    add_body(
        doc,
        "Your all-in-one campus app for outpass, food, sports, buzz, and student life.",
    )
    add_body(doc, f"Character count: {len('Your all-in-one campus app for outpass, food, sports, buzz, and student life.')} / 80")

    add_h2(doc, "3.2 Full description (max 4000 characters)")
    full_desc = """SuperCampus is the campus companion for students, faculty, alumni, and campus administrators.

Bring everyday campus life into one secure mobile app — from gate outpass and sports bookings to food menus, marketplace deals, project collaboration, and community buzz.

WHAT YOU CAN DO
• Sign in with your college account (USN / college email) or alumni activation flow
• View your digital campus profile, education, skills, and experience
• Request and manage outpass / gate pass with QR verification
• Browse campus food & dining menus
• Book sports arena and turf slots
• Buy and sell on the campus marketplace
• Discover community posts, trending buzz, and campus conversations
• Message and connect with people in your campus directory
• Find projects and internship opportunities
• Receive campus alerts and push notifications

WHO IT IS FOR
Students, faculty, alumni, and campus admins of participating colleges. The first campus experience is designed around NMIT Bengaluru and can expand to additional campuses.

PRIVACY & SECURITY
• Campus data is isolated per college
• Sessions use secure token-based authentication
• Profile photos and documents are stored securely
• You control profile visibility where the app allows it

Support: """ + SUPPORT_EMAIL + """
Privacy Policy: """ + PRIVACY_URL

    add_body(doc, full_desc)
    add_body(doc, f"Character count: {len(full_desc)} / 4000")

    add_h1(doc, "4. Graphics & media checklist")
    add_body(
        doc,
        "Insert the images below manually into this Word document (or upload the same files "
        "directly in Google Play Console → Store listing). Keep the file names as listed so "
        "the checklist stays clear for your designer / reviewer.",
    )
    add_table(
        doc,
        ["Asset", "Requirement", "Notes"],
        [
            ["App icon", "512 x 512 PNG (32-bit)", "Use assets/images/icon.png export"],
            ["Feature graphic", "1024 x 500 JPG/PNG", "Required for store listing"],
            ["Phone screenshots", "Min 2, up to 8", "Portrait; show Home, Outpass, Buzz, Food"],
            ["7-inch tablet screenshots", "Optional", "Recommended if tablet supported"],
            ["10-inch tablet screenshots", "Optional", "Recommended if tablet supported"],
            ["Promo video", "Optional YouTube URL", "Keep under 30–90 seconds if used"],
        ],
    )

    add_h2(doc, "4.1 Picture file names — insert manually")
    add_body(
        doc,
        "Place each screenshot / graphic under the matching heading. Leave the placeholder "
        "line until you paste the image. Suggested folder: docs/play-store/images/",
    )
    picture_slots = [
        (
            "App icon",
            "app-icon-512.png",
            "512 × 512 PNG, 32-bit with alpha. Square high-res icon.",
        ),
        (
            "Feature graphic",
            "feature-graphic-1024x500.png",
            "1024 × 500. Banner shown at top of Play Store listing.",
        ),
        (
            "Phone screenshot 1 — Home / Dashboard",
            "screenshot-01-home.png",
            "Portrait phone. Show campus home with shortcuts.",
        ),
        (
            "Phone screenshot 2 — Outpass / Gate pass",
            "screenshot-02-outpass.png",
            "Portrait phone. Request or QR outpass screen.",
        ),
        (
            "Phone screenshot 3 — Community / Buzz feed",
            "screenshot-03-buzz-feed.png",
            "Portrait phone. Posts / discover feed.",
        ),
        (
            "Phone screenshot 4 — Food & dining",
            "screenshot-04-food.png",
            "Portrait phone. Campus food menus.",
        ),
        (
            "Phone screenshot 5 — Sports booking",
            "screenshot-05-sports.png",
            "Portrait phone. Arena / turf booking.",
        ),
        (
            "Phone screenshot 6 — Marketplace",
            "screenshot-06-marketplace.png",
            "Portrait phone. Buy & sell listings.",
        ),
        (
            "Phone screenshot 7 — Chat / Connect",
            "screenshot-07-chat.png",
            "Portrait phone. Inbox or chat thread.",
        ),
        (
            "Phone screenshot 8 — Profile",
            "screenshot-08-profile.png",
            "Portrait phone. Student profile screen.",
        ),
        (
            "Tablet 7-inch (optional)",
            "tablet-7inch-01-home.png",
            "Optional. Same Home composition scaled for 7-inch.",
        ),
        (
            "Tablet 10-inch (optional)",
            "tablet-10inch-01-home.png",
            "Optional. Same Home composition scaled for 10-inch.",
        ),
    ]
    for title, filename, note in picture_slots:
        add_h2(doc, title)
        add_body(doc, f"File name to add: {filename}")
        add_body(doc, f"Guidance: {note}")
        placeholder = doc.add_paragraph()
        run = placeholder.add_run(
            f"[ INSERT IMAGE HERE: {filename} ]"
        )
        run.italic = True
        run.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)
        doc.add_paragraph()

    add_h1(doc, "5. App content & audience")
    add_table(
        doc,
        ["Question", "Recommended answer"],
        [
            ["Target age group", "18 and over (college students / staff). If minors under 18 may enroll, complete Families policies carefully."],
            ["News app?", "No"],
            ["COVID-19 related?", "No"],
            ["Contains ads?", "No (update if you add ads later)"],
            ["In-app purchases?", "No (update if marketplace payments are added)"],
            ["App access / login required?", "Yes — college directory / alumni activation"],
            ["How reviewers can access", "Provide a demo campus account (USN + password) in Play Console → App access"],
            ["Governmental / regulated?", "No, unless your campus contract requires it"],
        ],
    )

    add_h1(doc, "6. Content rating (IARC questionnaire hints)")
    add_bullets(
        doc,
        [
            "Violence: None",
            "Sexual content: None",
            "Language: Mild / user-generated possible in community posts — declare UGC if enabled",
            "Controlled substances: None",
            "Gambling: None",
            "User-generated content: Yes (campus posts, marketplace listings, chat messages)",
            "Shares user location: No precise continuous location tracking in current build",
            "Users can communicate: Yes (messages / community)",
            "Users can share personal info publicly: Limited by profile visibility settings",
        ],
    )

    add_h1(doc, "7. Google Play Data safety form (fill exactly in Console)")
    add_body(
        doc,
        "Play Console → App content → Data safety. Answers below match the current SuperCampus "
        "mobile + API behavior. Update this section if you add analytics SDKs, ads, or payments.",
    )

    add_h2(doc, "7.1 Data collected")
    add_table(
        doc,
        ["Data type", "Collected?", "Shared with third parties?", "Purpose", "Optional?"],
        [
            ["Name", "Yes", "No (campus operators only)", "Account, app functionality", "No"],
            ["Email address", "Yes", "No", "Account, authentication, support", "No"],
            ["Phone number", "Yes (directory / alumni)", "No", "Account verification, support", "No"],
            ["User IDs (USN / account id)", "Yes", "No", "Account, app functionality", "No"],
            ["Address / hostel residency", "Yes (if provided)", "No", "App functionality", "Yes"],
            ["Photos / videos", "Yes", "No", "Profile, posts, chat, marketplace", "Yes"],
            ["Files / docs", "Yes", "No", "Projects, directory CSV (admin)", "Yes"],
            ["Messages / chat", "Yes", "No", "App functionality", "Yes"],
            ["Other in-app content", "Yes (posts, listings, outpass)", "No", "App functionality", "Yes"],
            ["App interactions / crash", "Limited device/app diagnostics if enabled by OS", "No", "Analytics / stability", "N/A"],
            ["Device / push token", "Yes (notifications)", "No (push provider only as processor)", "App functionality", "Yes"],
            ["Approximate location", "No (unless later enabled)", "No", "—", "—"],
            ["Precise location", "No", "No", "—", "—"],
            ["Payment info", "No", "No", "—", "—"],
            ["Health / fitness", "No", "No", "—", "—"],
        ],
    )

    add_h2(doc, "7.2 Security practices")
    add_bullets(
        doc,
        [
            "Data is encrypted in transit (HTTPS / TLS).",
            "Users can request account deletion: Yes — via support email (document your process).",
            "Committed to Play Families Policy: Only if you target children; otherwise mark Not designed for children.",
            "Independent security review: No (unless you obtain one).",
        ],
    )

    add_h1(doc, "8. Android permissions used")
    add_table(
        doc,
        ["Permission / capability", "Why SuperCampus needs it"],
        [
            ["Camera", "Profile photo, community / chat media, outpass QR scan flows"],
            ["Photos / media / files", "Choose profile photo; attach images/documents"],
            ["Microphone (RECORD_AUDIO)", "Present via media/video stack; use only if recording is offered — remove if unused before release"],
            ["Notifications", "Campus alerts, outpass updates, messages"],
            ["Internet / network", "API calls to SuperCampus backend"],
            ["Foreground services (if added by Expo push)", "Reliable notification delivery on some devices"],
        ],
    )

    add_h1(doc, "9. Privacy policy requirement")
    add_body(
        doc,
        "Google Play requires a publicly accessible Privacy Policy URL for apps that collect "
        "user data. Host docs/play-store/privacy-policy.html on your website (or GitHub Pages / "
        "Firebase Hosting), then paste the live URL into Play Console and into the app config "
        "placeholders. A matching Word copy is in SuperCampus_Privacy_Policy.docx. The same "
        "policy text is available in-app under Profile → Privacy Policy.",
    )

    add_h1(doc, "10. Pre-release submission checklist")
    add_bullets(
        doc,
        [
            "Replace all [bracketed] company / domain / address placeholders",
            "Host privacy-policy.html and verify HTTPS URL opens without login",
            "Upload signed AAB (not debug APK) via Play Console / EAS Submit",
            "Complete Data safety form using Section 7",
            "Complete Content rating questionnaire",
            "Provide reviewer login credentials under App access",
            "Confirm target SDK meets Play requirements (current config targets SDK 35)",
            "Remove unused permissions (especially microphone) if not required",
            "Add feature graphic + at least 2 phone screenshots",
            "Declare User-generated content policy / reporting if community posts are live",
            "Test login, outpass, profile photo, notifications on a physical Android device",
        ],
    )

    add_h1(doc, "11. Suggested reviewer notes (App access)")
    add_body(
        doc,
        "SuperCampus requires a college directory account. Use the demo campus credentials below "
        "to review core flows (Home, Profile, Outpass, Food, Sports, Marketplace, Buzz).",
    )
    add_table(
        doc,
        ["Field", "Value"],
        [
            ["Campus / tenant", "[e.g. nmit]"],
            ["USN / email", "[demo student USN or email]"],
            ["Password", "[temporary reviewer password]"],
            ["Notes", "Account is pre-activated. Push notifications optional for review."],
        ],
    )

    add_h1(doc, "12. Contact for Play Console")
    add_table(
        doc,
        ["Role", "Contact"],
        [
            ["Developer / publisher", COMPANY],
            ["Support", SUPPORT_EMAIL],
            ["Privacy requests", PRIVACY_EMAIL],
            ["Postal address", ADDRESS],
        ],
    )

    path = OUT_DIR / "Google_Play_Store_Listing_Documentation.docx"
    doc.save(path)
    return path


def build_privacy_doc() -> Path:
    doc = Document()
    set_doc_defaults(doc)

    add_title(doc, "SUPERCAMPUS PRIVACY POLICY")
    add_subtitle(doc, "Aligned with Google Play User Data / Data safety requirements")
    add_subtitle(doc, f"Effective date: {TODAY}  |  Last updated: {TODAY}")
    doc.add_paragraph()

    add_body(
        doc,
        f"This Privacy Policy explains how {COMPANY} (“SuperCampus”, “we”, “us”, or “our”) "
        "collects, uses, stores, shares, and protects personal information when you use the "
        "SuperCampus mobile application (Android package com.supercampus.app) and related "
        "backend services (together, the “Service”).",
    )
    add_body(
        doc,
        "By creating an account or using SuperCampus, you agree to this Policy. If you do not "
        "agree, please do not use the Service.",
    )

    add_h1(doc, "1. Who we are")
    add_table(
        doc,
        ["Item", "Details"],
        [
            ["Controller / operator", COMPANY],
            ["App name", "SuperCampus"],
            ["Package name", "com.supercampus.app"],
            ["Website", WEBSITE],
            ["Privacy contact", PRIVACY_EMAIL],
            ["Support contact", SUPPORT_EMAIL],
            ["Postal address", ADDRESS],
        ],
    )
    add_body(
        doc,
        "Each participating college (“Campus”) may act as an independent or joint controller "
        "for student directory data it supplies. SuperCampus processes that data to provide "
        "campus features to authorized users of that college only.",
    )

    add_h1(doc, "2. Information we collect")
    add_h2(doc, "2.1 Account and directory information")
    add_bullets(
        doc,
        [
            "Full name",
            "College email address and/or University Seat Number (USN) / username",
            "Mobile phone number (for verification or alumni activation)",
            "Role (student, faculty, alumni, campus admin)",
            "Department, batch, programme, and related college directory fields",
            "Hostel / residency status when provided",
            "Password (stored in hashed form by the Service; we do not store plaintext passwords)",
        ],
    )

    add_h2(doc, "2.2 Profile and content you submit")
    add_bullets(
        doc,
        [
            "Profile photo and cover image",
            "Bio, skills, education, and experience entries",
            "Community posts, reactions, and media",
            "Chat / direct messages and attached images",
            "Marketplace listings and inquiries",
            "Project and internship related submissions / documents",
            "Outpass / gate-pass requests and related status history",
            "Sports booking requests and food browsing activity needed to render menus",
        ],
    )

    add_h2(doc, "2.3 Device and technical information")
    add_bullets(
        doc,
        [
            "Device type, OS version, and app version",
            "Push notification token (to deliver campus alerts)",
            "IP address and standard server logs (security, abuse prevention, diagnostics)",
            "Session authentication tokens stored securely on your device",
        ],
    )

    add_h2(doc, "2.4 Permissions on your device")
    add_body(doc, "Depending on features you use, SuperCampus may request:")
    add_bullets(
        doc,
        [
            "Camera — profile photos, media capture, QR / scan related features",
            "Photos / files — selecting images or documents to upload",
            "Microphone — only if a media feature requires audio capture",
            "Notifications — campus alerts, messages, and outpass updates",
        ],
    )
    add_body(
        doc,
        "You can deny or revoke permissions in system settings. Some features will not work "
        "without the related permission.",
    )

    add_h2(doc, "2.5 Information we do not intentionally collect")
    add_bullets(
        doc,
        [
            "Precise continuous GPS tracking for advertising",
            "Payment card details (no in-app payments in the current release)",
            "Health or biometric templates",
            "Advertising IDs for personalized ads (no ads in the current release)",
        ],
    )

    add_h1(doc, "3. How we use information")
    add_bullets(
        doc,
        [
            "Create and authenticate your campus account",
            "Provide campus features (outpass, food, sports, marketplace, projects, community, messaging)",
            "Personalize your home experience and profile visibility preferences",
            "Send transactional and campus operational notifications",
            "Maintain security, prevent fraud/abuse, and troubleshoot errors",
            "Comply with legal obligations and college administration requirements",
            "Improve product reliability and user experience",
        ],
    )
    add_body(
        doc,
        "We do not sell your personal information. We do not use your campus data for "
        "third-party advertising in the current release.",
    )

    add_h1(doc, "4. How we share information")
    add_body(doc, "We may share information only as follows:")
    add_bullets(
        doc,
        [
            "Within your Campus: other authorized users may see profile or content based on visibility and role (e.g., faculty approving outpass).",
            "Campus administrators: directory imports, approvals, and operational management.",
            "Service providers / processors: hosting, databases, object storage, email/SMS OTP, and push notification delivery — bound by contractual confidentiality.",
            "Legal / safety: when required by law, court order, or to protect users, Campus, or SuperCampus.",
            "Business transfer: if SuperCampus assets are transferred, data may move under continuing privacy protections.",
        ],
    )
    add_body(
        doc,
        "Campus databases are separated by college tenant. Users of one campus do not receive "
        "another campus’s private directory by default.",
    )

    add_h1(doc, "5. Data safety summary (Google Play)")
    add_table(
        doc,
        ["Play Console topic", "Our practice"],
        [
            ["Data collected", "Account, personal identifiers, photos/files, messages, app activity needed for features"],
            ["Data shared with other companies for their own purposes", "No"],
            ["Data sold", "No"],
            ["Encryption in transit", "Yes (HTTPS / TLS)"],
            ["Users can request deletion", "Yes — contact " + PRIVACY_EMAIL],
            ["Designed for children", "No — intended for college communities (generally 18+)"],
        ],
    )

    add_h1(doc, "6. Retention")
    add_body(
        doc,
        "We retain personal data while your account is active and as needed to provide the "
        "Service. Campus directory records may be retained according to the college’s policies. "
        "Operational logs are kept for a limited period for security and diagnostics. When you "
        "request deletion, we delete or anonymize personal data unless retention is required by "
        "law or legitimate campus records (for example, approved outpass history required by the college).",
    )

    add_h1(doc, "7. Security")
    add_bullets(
        doc,
        [
            "TLS encryption for data in transit",
            "Token-based authentication; session tokens stored in the device secure store when “Remember me” is enabled",
            "Role-based access control on campus APIs",
            "Soft-delete and audit practices on server records where implemented",
            "Access to production systems limited to authorized personnel",
        ],
    )
    add_body(
        doc,
        "No method of transmission or storage is 100% secure. Please protect your password and "
        "device lock screen.",
    )

    add_h1(doc, "8. Your rights and choices")
    add_bullets(
        doc,
        [
            "Access / update profile information in the app",
            "Adjust profile visibility settings where available",
            "Turn off push notifications in system settings",
            "Revoke camera / photos / microphone permissions in system settings",
            "Request a copy, correction, or deletion of your personal data by emailing "
            + PRIVACY_EMAIL,
            "Sign out to clear the local session from your device",
        ],
    )
    add_body(
        doc,
        "We will respond to verified requests within a reasonable period. Campus-controlled "
        "directory data may also require action by your college administrator.",
    )

    add_h1(doc, "9. Children’s privacy")
    add_body(
        doc,
        "SuperCampus is designed for college / university communities and is not directed to "
        "children under 13 (or the equivalent minimum age in your jurisdiction). We do not "
        "knowingly collect personal information from children. If you believe a child has "
        f"provided personal data, contact {PRIVACY_EMAIL} and we will take appropriate steps.",
    )

    add_h1(doc, "10. International / multi-campus processing")
    add_body(
        doc,
        "Data may be processed on servers in the country where the Campus or our hosting "
        "providers operate. By using the Service you understand that your information may be "
        "transferred to and processed in those locations under appropriate safeguards.",
    )

    add_h1(doc, "11. Third-party links and services")
    add_body(
        doc,
        "The app may open external links (for example documents or college resources). Those "
        "sites have their own privacy practices. This Policy applies only to SuperCampus.",
    )

    add_h1(doc, "12. Changes to this Policy")
    add_body(
        doc,
        "We may update this Privacy Policy to reflect product, legal, or Play policy changes. "
        "We will revise the “Last updated” date and, when changes are material, provide "
        "additional notice in the app or by email where appropriate. Continued use after the "
        "effective date means you accept the updated Policy.",
    )

    add_h1(doc, "13. Contact us")
    add_body(doc, "For privacy questions, data requests, or complaints:")
    add_bullets(
        doc,
        [
            f"Privacy: {PRIVACY_EMAIL}",
            f"Support: {SUPPORT_EMAIL}",
            f"Postal: {ADDRESS}",
            f"Policy URL: {PRIVACY_URL}",
        ],
    )

    add_h1(doc, "14. Google Play disclosure consistency")
    add_body(
        doc,
        "The Data safety section in Google Play Console for SuperCampus must remain consistent "
        "with this Policy. If you introduce ads, analytics SDKs, payments, or location tracking, "
        "update both the Console form and this Policy before releasing that version.",
    )

    path = OUT_DIR / "SuperCampus_Privacy_Policy.docx"
    doc.save(path)
    return path


def build_privacy_html() -> Path:
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>SuperCampus Privacy Policy</title>
  <style>
    :root {{
      --bg: #080b11;
      --card: #0f172a;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #60a5fa;
      --border: #1e293b;
    }}
    body {{
      margin: 0;
      font-family: Georgia, "Times New Roman", serif;
      background: radial-gradient(1200px 600px at 10% -10%, #1e3a8a 0%, transparent 55%),
                  radial-gradient(900px 500px at 100% 0%, #0ea5e9 0%, transparent 40%),
                  var(--bg);
      color: var(--text);
      line-height: 1.65;
    }}
    main {{
      max-width: 760px;
      margin: 0 auto;
      padding: 48px 20px 80px;
    }}
    h1 {{
      font-size: 2rem;
      margin-bottom: 0.25rem;
      letter-spacing: -0.02em;
    }}
    .meta {{ color: var(--muted); margin-bottom: 2rem; }}
    h2 {{
      margin-top: 2rem;
      font-size: 1.25rem;
      color: var(--accent);
    }}
    h3 {{ margin-top: 1.25rem; font-size: 1.05rem; }}
    ul {{ padding-left: 1.2rem; }}
    li {{ margin: 0.35rem 0; }}
    a {{ color: var(--accent); }}
    .card {{
      background: color-mix(in srgb, var(--card) 88%, transparent);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px 22px;
      margin: 1rem 0 1.5rem;
    }}
    table {{
      width: 100%;
      border-collapse: collapse;
      font-size: 0.95rem;
    }}
    th, td {{
      border: 1px solid var(--border);
      padding: 10px 12px;
      text-align: left;
      vertical-align: top;
    }}
    th {{ color: var(--accent); }}
    .note {{
      color: var(--muted);
      font-size: 0.95rem;
      border-left: 3px solid var(--accent);
      padding-left: 12px;
    }}
  </style>
</head>
<body>
  <main>
    <h1>SuperCampus Privacy Policy</h1>
    <p class="meta">Effective date: {TODAY} · Last updated: {TODAY}<br/>
      App: SuperCampus (com.supercampus.app)</p>

    <p class="note">Replace bracketed placeholders with your legal entity details before hosting this page for Google Play.</p>

    <p>This Privacy Policy explains how <strong>{COMPANY}</strong> (“SuperCampus”, “we”, “us”, or “our”)
      collects, uses, stores, shares, and protects personal information when you use the SuperCampus
      mobile application and related backend services (the “Service”).</p>

    <div class="card">
      <table>
        <tr><th>Item</th><th>Details</th></tr>
        <tr><td>Controller / operator</td><td>{COMPANY}</td></tr>
        <tr><td>Privacy contact</td><td><a href="mailto:{PRIVACY_EMAIL}">{PRIVACY_EMAIL}</a></td></tr>
        <tr><td>Support</td><td><a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a></td></tr>
        <tr><td>Website</td><td>{WEBSITE}</td></tr>
        <tr><td>Postal address</td><td>{ADDRESS}</td></tr>
      </table>
    </div>

    <h2>1. Information we collect</h2>
    <h3>Account &amp; directory</h3>
    <ul>
      <li>Name, college email / USN, phone number, role, department, batch, programme</li>
      <li>Hostel / residency status when provided</li>
      <li>Authentication credentials (passwords stored hashed)</li>
    </ul>
    <h3>Content you submit</h3>
    <ul>
      <li>Profile photos, bio, skills, education, experience</li>
      <li>Community posts, chat messages, marketplace listings</li>
      <li>Outpass requests, sports bookings, project / internship documents</li>
    </ul>
    <h3>Device &amp; technical</h3>
    <ul>
      <li>Device / OS / app version, IP and server logs</li>
      <li>Push notification tokens</li>
      <li>Secure session tokens on device</li>
    </ul>

    <h2>2. Permissions</h2>
    <ul>
      <li><strong>Camera</strong> — photos and scan-related features</li>
      <li><strong>Photos / files</strong> — uploads</li>
      <li><strong>Microphone</strong> — only if a media feature needs audio</li>
      <li><strong>Notifications</strong> — campus alerts and messages</li>
    </ul>

    <h2>3. How we use information</h2>
    <ul>
      <li>Authenticate accounts and deliver campus features</li>
      <li>Send operational notifications</li>
      <li>Security, abuse prevention, troubleshooting</li>
      <li>Legal and college administration requirements</li>
    </ul>
    <p>We do <strong>not</strong> sell personal information and do not use campus data for third-party ads in the current release.</p>

    <h2>4. Sharing</h2>
    <ul>
      <li>Within your campus based on role and visibility settings</li>
      <li>With campus administrators for directory / approvals</li>
      <li>With processors (hosting, storage, OTP, push) under contract</li>
      <li>When required by law or to protect users and the Service</li>
    </ul>

    <h2>5. Google Play Data safety summary</h2>
    <div class="card">
      <table>
        <tr><th>Topic</th><th>Practice</th></tr>
        <tr><td>Data collected</td><td>Account identifiers, photos/files, messages, feature activity</td></tr>
        <tr><td>Sold / used for third-party ads</td><td>No</td></tr>
        <tr><td>Encryption in transit</td><td>Yes (HTTPS / TLS)</td></tr>
        <tr><td>Deletion request</td><td>Yes — email {PRIVACY_EMAIL}</td></tr>
        <tr><td>Designed for children</td><td>No (college communities, generally 18+)</td></tr>
      </table>
    </div>

    <h2>6. Retention &amp; security</h2>
    <p>We retain data while accounts are active and as required for campus operations or law.
      We use TLS in transit, secure session storage on device, and role-based API access.
      No system is perfectly secure; protect your password and device.</p>

    <h2>7. Your rights</h2>
    <ul>
      <li>Access and update profile data in the app</li>
      <li>Control notification and OS permissions</li>
      <li>Request access, correction, or deletion via {PRIVACY_EMAIL}</li>
      <li>Sign out to clear the local session</li>
    </ul>

    <h2>8. Children’s privacy</h2>
    <p>SuperCampus is not directed to children under 13. Contact us if you believe a child provided personal data.</p>

    <h2>9. Changes</h2>
    <p>We may update this Policy and will revise the “Last updated” date. Material changes may also be notified in-app or by email.</p>

    <h2>10. Contact</h2>
    <p>
      Privacy: <a href="mailto:{PRIVACY_EMAIL}">{PRIVACY_EMAIL}</a><br/>
      Support: <a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a><br/>
      Address: {ADDRESS}
    </p>
  </main>
</body>
</html>
"""
    path = OUT_DIR / "privacy-policy.html"
    path.write_text(html, encoding="utf-8")
    return path


def main() -> None:
    listing = build_listing_doc()
    privacy = build_privacy_doc()
    html = build_privacy_html()
    print(f"Wrote {listing}")
    print(f"Wrote {privacy}")
    print(f"Wrote {html}")


if __name__ == "__main__":
    main()
