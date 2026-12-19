# Supercampus Mobile – Enterprise Feature-Sliced Architecture (IEBA Standard)

> **Document Version:** 1.0.0  
> **Target Audience:** Client Technical Leads, Mobile Architects, Engineering Team  
> **Platforms Supported:** iOS & Android (Cross-Platform)  
> **Theme:** Obsidian Black & Electric Blue (`#080B11` / `#2563EB`)

---

## 1. Executive Summary & Tech Stack

This document defines the production engineering standard, code structure, and architectural boundaries for the **Supercampus Mobile Application**. The structure is modeled after the proven **IEBA (Feature-Sliced Enterprise)** frontend architecture, customized specifically for modern **React Native** and **Expo Router**.

### Core Technology Stack

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | Expo SDK | `~58.0.19` | Native runtime, OTA updates, Continuous Native Generation (CNG) |
| **Engine** | React Native | `0.88.0` (React 19.3) | Cross-platform native rendering for iOS & Android |
| **Routing** | Expo Router | `~58.0.26` | File-system-based, deep-link ready, fully typed navigation |
| **Language** | TypeScript | `~6.0.3` | Strict type safety across components, models, and APIs |
| **Styling & Theme** | Design Token System / Tailwind CSS Paradigm | - | Obsidian Black & Electric Blue design tokens with responsive scaling |
| **Layout & Ergonomics** | React Native Safe Area Context | `~5.10.1` | Safe padding for iPhone Dynamic Island, notches, and Android system bars |
| **Motion** | React Native Reanimated | `4.7.1` | 60/120 FPS native thread animations & glow transitions |

---

## 2. Architectural Blueprint: 3-Tier Layering

The codebase is organized into three strictly separated tiers to ensure **maintainability**, **zero code duplication**, and **clean client handoffs**:

```
src/
├── components/          ← TIER 1: Shared UI Primitives (Write once, reuse everywhere)
│   └── ui/              ← Button, Input, Card, CampusCard, Banner, Note, LogoLoader, VideoPlayer…
├── layouts/             ← TIER 2: Screen shells — ScreenContainer, CampusScreen, AppBottomTabs
├── app/                 ← TIER 2: Expo Router Navigation Tree (Thin screen routes)
│   ├── _layout.tsx      ← Root providers (auth → profile theme → alerts) and auth gating
│   └── (auth)/          ← Public / Guest screens (login, forgot password, privacy policy)
├── features/            ← TIER 3: Domain Features (Self-contained business modules)
│   ├── auth/            ← Session, login, forgot password, privacy policy
│   ├── admin/           ← Alumni approvals, directory CSV import, parent phone edit
│   ├── chat/            ← Inbox, chat detail, group chats
│   ├── community/       ← Discover feed, posts, comments, polls
│   ├── connect/         ← Clubs, events, opportunities, member directory
│   ├── food/            ← Campus dining (ChangePay + Razorpay)
│   ├── home/            ← Home dashboard widgets
│   ├── landing/         ← Pre-login landing screen
│   ├── marketplace/     ← Campus store + student buy & sell
│   ├── notifications/   ← Notification inbox, unread count, push registration
│   ├── outpass/         ← Hostel outpass requests and approvals
│   ├── profile/         ← Profile, delete account, account theme sync
│   ├── projects/        ← Student projects
│   ├── referral/        ← Referral codes
│   ├── services/        ← Campus services hub, scan screen
│   └── sports/          ← Court booking, passes, find players
├── constants/           ← Design tokens, colors, layout metrics
├── theme/               ← AppThemeProvider, useAppTheme / useColors / useThemedStyles, theme preference storage
├── hooks/               ← Generic app-wide hooks (use-async-resource, use-mutation)
├── lib/                 ← Infrastructure: api/ (client, errors, error-message, media), config/ (env), files/ (open-document), storage/, navigation/, validation/ (field-errors)
└── types/               ← Types used by 2+ features (navigation tabs, session auth)
```

**Dependency direction:** `app → features → (components/ui, layouts, hooks, lib, theme, constants, types)`. Shared tiers never import from `features/`; features import each other only through `@/features/<name>` (the feature's `index.ts`). ESLint (`eslint.config.js`) enforces feature boundaries, absolute imports, and env access.

---

## 3. Tier Breakdown & Directory Standard

### Tier 1 — Shared UI Primitives (`src/components/ui/`)
**Rule:** Implement common UI components **only once** in this folder. Modifying a component here propagates improvements across the entire application without touching screen code.

| Component | Responsibility |
| :--- | :--- |
| `Button.tsx` | Electric blue primary button, outline button, loading state, haptic press feedback |
| `Input.tsx` | Black surface input field with focus glow ring, clear button, password reveal toggle |
| `Card.tsx` | Elevated container with subtle glass border and dark slate fill |
| `Badge.tsx` | Status tags and chips with electric cyan/blue accents |
| `Loader.tsx` | Smooth loading spinner for async operations |

*Feature-specific UI (like a dedicated login widget or campus card) belongs inside `src/features/<feature-name>/components/`, never in Tier 1.*

---

### Tier 2 — App Shell & Layouts (`src/layouts/` & `src/app/`)

1. **`src/layouts/ScreenContainer.tsx`**:
   - Manages notch & safe area insets via `react-native-safe-area-context`.
   - Handles platform-specific keyboard behavior:
     ```tsx
     behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
     ```
   - Automatically dismisses the keyboard when touching outside interactive fields.
2. **`src/app/` (Expo Router)**:
   - Routes act purely as **thin orchestrators**. They import the feature components from `src/features/` and render them inside the layout.
   - Example route `src/app/(auth)/login.tsx` simply renders `<LoginFeature />`.

---

### Tier 3 — Feature Slices (`src/features/<feature-name>/`)

Every business capability is an isolated, self-contained feature slice following the **IEBA canonical pattern**:

```text
src/features/notifications/          ← reference implementation
├── api/            ← apiRequest calls; every response parsed with a Zod schema. No React
│   └── notification-api.ts
├── hooks/          ← use-*.ts; own loading / error / data state (built on @/hooks/use-async-resource)
│   ├── use-notifications.ts
│   ├── use-mark-notifications-read.ts
│   ├── use-unread-notification-count.ts
│   └── use-push-notifications.ts
├── screens/        ← Full screens rendered by src/app routes
│   └── notifications-screen.tsx
├── components/     ← Feature-only components and modals
│   └── notification-row.tsx
├── schemas/        ← *.schema.ts (Zod) for API responses and forms
│   └── notification.schema.ts
├── types/          ← z.infer<> types + feature-local types
│   └── notification.types.ts
├── constants/      ← *.constants.ts
├── utils/          ← Pure helpers (no network, no React)
└── index.ts        ← The ONLY public entry point for other features and routes
```

File names are kebab-case (`notification-row.tsx` exports `NotificationRow`). `apiRequest` attaches the session token and tenant itself — API functions never take `token` / `tenantId` parameters, and query strings are built with `URLSearchParams`.

#### Shared hook building blocks
- `useAsyncResource(load, fallbackError)` (`@/hooks/use-async-resource`) → `{ data, isLoading, isRefreshing, error, refetch, revalidate, setData }`. `refetch` shows the pull-to-refresh spinner; `revalidate` reloads silently; `setData` applies optimistic updates.
- `useSignedInLoader(load, enabled)` (`@/features/auth`) gates a loader until a session exists.
- `useMutation(run, fallbackError)` (`@/hooks/use-mutation`) → `{ mutate, isPending, error, reset }`; `mutate` rethrows so callers can show `useAppAlert()` outcomes.
- Role checks go through `hasAnyRole` / `isAdminRole` (`@/features/auth`), never string matching on `user.role`.
- Modals are lazy-mounted by the parent (`{isOpen && <XModal ... />}`) so hidden modals don't render or fetch.

#### The Golden Data Flow Rule:
```
Route (src/app/notifications.tsx)
  ↓
Feature Screen (NotificationsScreen)
  ↓
Feature Hook (useNotifications)
  ↓
Feature API (notificationApi.list → Zod parse)
  ↓
Backend Service
```
*UI components NEVER make direct HTTP/API calls. They consume feature hooks.*

---

## 4. Visual Design System: Black & Electric Blue Theme

Designed for high-contrast readability, sleek modern aesthetics, and battery efficiency on OLED displays (iPhone and modern Android devices).

### Color Tokens (`src/constants/colors.ts`)

| Token | Hex Value | Semantic Usage |
| :--- | :--- | :--- |
| `palette.black.900` | `#080B11` | Deep obsidian canvas background |
| `palette.black.800` | `#0F172A` | Elevated card & surface container |
| `palette.black.700` | `#111827` | Field input backgrounds |
| `palette.slate.600` | `#1E293B` | Subtle card borders & dividers |
| `palette.blue.primary` | `#313491` | Primary brand Royal Indigo Blue (Client specification) |
| `palette.blue.light` | `#4F55C9` | Active input border & glow highlight |
| `palette.cyan.accent` | `#6366F1` | Neon accent for tags & links |
| `palette.white` | `#F8FAFC` | High-contrast title and body text |
| `palette.slate.400` | `#94A3B8` | Muted placeholders & secondary labels |
| `palette.red.500` | `#EF4444` | Validation and system error alerts |

Categorical colours (badges, charts, icon tiles) use the `accent` group (`green`, `blue`, `indigo`, `pink`, `amber`, `sky`, `slate`, `red`, `purple`, `orange`) defined for both palettes; tinted backgrounds use `withAlpha(hex, alpha)` from `@/constants/colors` instead of hand-written `rgba(...)`.

---

## 5. Cross-Platform Guidelines (iOS & Android)

1. **Notches, Islands & Navigation Bars**:
   - All root views integrate `useSafeAreaInsets()`.
   - Android navigation gesture bars are given explicit bottom spacing.
   - iOS Dynamic Island / status bar is safeguarded with light content:
     ```tsx
     <StatusBar style="light" />
     ```
2. **Keyboard Management**:
   - `keyboardShouldPersistTaps="handled"` on all scroll containers.
   - Keyboard dismissing through `TouchableWithoutFeedback`.
3. **Touch Targets**:
   - All interactive touch items satisfy the **minimum 48×48 dp** standard recommended by Google Material & Apple Human Interface Guidelines.
4. **Platform-Specific Polish**:
   - Shadows on iOS use `shadowColor`, `shadowOffset`, `shadowOpacity`, `shadowRadius`.
   - Android shadows use `elevation` with subtle border fallback for consistent black surfaces.

---

## 6. Component Reuse & Theme Consumption Guidelines

To maintain visual consistency and rapid feature velocity across both iOS and Android, all development strictly adheres to the **Component Reuse Contract**:

### Rule 1: Never Hardcode Hex Colors
- **Prohibited:** `backgroundColor: '#2563EB'`, `color: '#F8FAFC'` in feature files.
- **Enforced:** Always import semantic tokens from `@/constants/colors`:
  ```tsx
  import { Colors } from '@/constants/colors';

  const styles = StyleSheet.create({
    banner: {
      backgroundColor: Colors.background.surface,
      borderColor: Colors.border.subtle,
      shadowColor: Colors.primary.glow,
    },
  });
  ```

### Rule 2: Tier 1 Shared UI Primitive Standard
Every standard form element, interactive touch target, and container is built inside `src/components/ui/` with full theme integration and cross-platform handling:

```tsx
import { Button, Input, Card, Checkbox, Badge } from '@/components/ui';

// Example: Reusable Usage in Any Screen
<Card>
  <Input
    label="Email Address"
    placeholder="you@campus.edu"
    leftIcon="mail"
    value={email}
    onChangeText={setEmail}
    error={errors.email}
  />
  <Checkbox
    label="Remember credentials"
    checked={rememberMe}
    onToggle={setRememberMe}
  />
  <Button
    title="Sign In"
    variant="primary"
    loading={isLoading}
    onPress={handleLogin}
  />
</Card>
```

### Rule 3: Tier 1 vs. Tier 3 Separation
- **Tier 1 (`src/components/ui/`)**: Completely generic, zero business logic, zero API references. Accepts generic callbacks (`onPress`, `onChangeText`, `value`).
- **Tier 3 (`src/features/<feature>/components/`)**: Feature-specific compositions that bind data, validation state, and feature hooks.

### Rule 4: Universal Google Fonts Usage
- All typography strictly utilizes the **Outfit** Google Font suite through `@/constants/fonts`:
  - `Typography.regular`: `Outfit_400Regular` (body text, inputs)
  - `Typography.medium`: `Outfit_500Medium` (checkboxes, dividers, errors)
  - `Typography.semiBold`: `Outfit_600SemiBold` (buttons, labels, links)
  - `Typography.bold`: `Outfit_700Bold` (section titles, headers)
  - `Typography.black`: `Outfit_900Black` (brand display titles)

---

## 7. Client Handoff & Quality Checklist

Before submitting code reviews or deploying builds:
- [x] **Strict TypeScript**: Run `npx tsc --noEmit` — zero compilation errors.
- [x] **Linting**: Run `npx expo lint` — clean rules pass.
- [x] **Folder Consistency**: All new features follow `src/features/<feature-name>/`.
- [x] **No Inline Styles Duplication**: Shared controls use `src/components/ui/`.
- [x] **Both Platforms Verified**: Verified on Android and iOS layouts.

