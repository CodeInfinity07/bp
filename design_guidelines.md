# BetPro Sports Betting Platform - Design Guidelines

## Design Approach: Design System with Industry Reference

**Selected System**: Material Design adapted for financial/betting applications, with inspiration from established betting platforms (Betfair, Bet365) for data density and real-time updates.

**Rationale**: This is a data-intensive, utility-focused platform requiring clarity, speed, and trust. The design must support rapid decision-making, hierarchical permissions, and complex financial operations while maintaining visual consistency across high-frequency updates.

## Core Design Principles

1. **Data Density First**: Maximize information display without clutter - users need to scan multiple markets, odds, and balances simultaneously
2. **Real-time Clarity**: Updates must be immediately visible but non-disruptive to user focus
3. **Hierarchical Visual Language**: Role-based UI elements clearly distinguish Owner/SuperMaster/Master/Bettor capabilities
4. **Financial Confidence**: Transaction interfaces inspire trust through clear, secure-feeling design
5. **Speed-Optimized UX**: Every interaction designed for rapid execution critical in live betting

## Typography System

**Primary Font**: Inter (Google Fonts) - exceptional legibility at small sizes, perfect for data tables
**Secondary Font**: Roboto Mono (Google Fonts) - for numerical data, odds, balances

### Hierarchy
- **Page Headers**: 28px/700 (Inter)
- **Section Titles**: 20px/600 (Inter)
- **Data Labels**: 14px/500 (Inter)
- **Numerical Data**: 16px/500 (Roboto Mono) - odds, balances, stakes
- **Running Text**: 14px/400 (Inter)
- **Small Labels**: 12px/500 (Inter) - timestamps, meta info

## Layout System

**Spacing Primitives**: Use Tailwind units of 2, 4, 8, 12, 16, 24 consistently
- Component padding: p-4 (16px)
- Section spacing: space-y-8 (32px)
- Card spacing: gap-4 between cards
- Form field spacing: space-y-4

**Grid Structure**:
- Sidebar: Fixed 240px width on desktop
- Main content: Fluid with max-w-7xl container
- Two-column layouts: 60/40 split for main/detail views
- Three-column for market grids: Equal width with gap-4

## Component Library

### Navigation
**Sidebar Navigation** (Persistent Left Panel):
- Dark background with subtle gradient
- Active item: Green accent bar (4px left border) + lighter background
- Nested menus: Indent 16px with subtle connector lines
- Sport icons: 24px with consistent stroke weight
- Collapsible sections with smooth 200ms transitions
- Role indicator badge at top showing current user level

**Top Header**:
- Fixed height 64px
- User dropdown right-aligned with role badge
- Wallet display: Credit and Cash separated with divider, green for positive, red for negative
- Quick actions: Notifications, settings icons (24px)

### Data Display Components

**Market Odds Grid**:
- Three-column layout: Runner name (40%) | Back odds (30%) | Lay odds (30%)
- Back odds: Blue tinted cells (rgb(219, 234, 254))
- Lay odds: Pink tinted cells (rgb(252, 231, 243))
- Odds buttons: 16px height, Roboto Mono font
- Flash animations: Yellow background pulse (600ms) on value change
- Suspended markets: Gray overlay with "SUSPENDED" text

**Ledger Table**:
- Striped rows for readability (subtle gray on alternates)
- Fixed header on scroll
- Columns: # (50px) | Date (180px) | Description (flex-1) | Amount (120px right-align) | Balance (120px right-align)
- Running balance: Bold, color-coded (green positive, red negative)
- Hover state: Slight background highlight
- Responsive: Stack to cards on mobile

**Transaction Cards** (for mobile):
- White background with 8px border-radius
- Transaction type icon (32px) top-left
- Description text-base
- Amount/Balance right-aligned, bold
- Timestamp text-sm text-gray-500

### Forms & Modals

**Deposit/Withdraw Modal**:
- Centered overlay with backdrop blur
- Modal: 480px max-width, 24px padding
- Tabs at top: "Cash" and "Credit" clearly labeled
- Form fields with 12px spacing
- Amount input: Large (48px height), Roboto Mono font
- Description textarea: 96px height
- Action buttons: Full-width primary button (48px height)
- Current balance displayed prominently at top
- Max withdraw calculated and shown

**Date Range Picker**:
- Side-by-side calendars for from/to selection
- Quick presets: Today, Yesterday, Last 7 Days, Last 30 Days, This Month
- Apply button: Primary action
- Clear visual indication of selected range

### Buttons & Actions

**Primary Button** (Bet Placement, Confirm):
- Height: 40px, px-6 padding
- Green background (#00b181)
- White text, 14px/600
- Hover: Darken 10%
- Active: Scale 0.98

**Secondary Button** (Cancel, Back):
- Height: 40px, px-6 padding
- Border 2px, transparent background
- Hover: Light background

**Bet Action Buttons** (Back/Lay):
- Height: 48px for primary stake buttons
- Back: Blue background
- Lay: Pink background
- Large touch targets for mobile
- Odds value top, stake amount bottom in each button

### Visual Feedback

**Real-time Updates**:
- Flash animation: 600ms yellow highlight fade
- New data: Slide-in from right (200ms)
- Removed markets: Fade out (300ms)
- Loading states: Skeleton screens matching data structure

**Status Indicators**:
- Active/Open: Green dot + "OPEN" badge
- Suspended: Yellow dot + "SUSPENDED" badge
- Settled: Gray dot + "SETTLED" badge
- Dot size: 8px, badge: 12px text

**Balance Changes**:
- Positive change: Green up arrow icon
- Negative change: Red down arrow icon
- Animate balance number count-up/down (500ms)

### User Role Differentiation

**Visual Hierarchy Indicators**:
- Owner: Gold accent color + crown icon
- SuperMaster: Silver accent + star icon
- Master: Bronze accent + badge icon
- Bettor: Standard green accent + user icon

**Permission-Based UI**:
- Disabled actions for lower roles: 50% opacity + lock icon
- Role badge always visible in header
- Downline management: Tree view with connecting lines showing hierarchy

## Accessibility

**Critical Requirements**:
- All numerical data: High contrast ratios (WCAG AAA for financial data)
- Focus indicators: 3px green outline on all interactive elements
- Keyboard navigation: Full support with visible focus states
- Screen reader labels: Comprehensive ARIA labels for odds, balances
- Color alone never conveys information: Icons + text always paired

## Responsive Behavior

**Desktop (1200px+)**:
- Sidebar expanded
- Three-column market grids
- Side-by-side modals for quick actions

**Tablet (768px-1199px)**:
- Collapsible sidebar
- Two-column market grids
- Full-width modals

**Mobile (<768px)**:
- Bottom navigation bar for primary actions
- Single column layouts
- Card-based ledger display
- Swipeable tabs for Credit/Cash wallets
- Sticky header with condensed wallet display

## Animation Guidelines

**Principle**: Minimal animations - functional only, never decorative

**Allowed Animations**:
- Flash updates: 600ms yellow fade on data change
- Modal transitions: 200ms ease-in-out
- Dropdown menus: 150ms slide-down
- Loading states: Pulse animation on skeletons

**Forbidden**:
- Page transitions
- Decorative hover effects
- Parallax scrolling
- Auto-playing carousels

## Images

**No Hero Images**: This is a data-focused application. All screen real estate prioritizes information density.

**Icons Only**:
- Sport icons: 24px, consistent stroke style from Heroicons
- Status icons: 16px for inline indicators
- User role icons: 20px in badges
- No decorative imagery

**Logo**: Simple wordmark "BetPro" in green, no complex graphics

This design system ensures BetPro feels professional, trustworthy, and optimized for the high-speed, data-intensive nature of sports betting while clearly supporting the hierarchical user model and dual wallet system.