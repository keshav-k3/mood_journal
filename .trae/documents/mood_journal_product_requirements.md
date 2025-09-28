# Mood Journal App - Product Requirements Document

## 1. Product Overview
A personal mood tracking application that enables users to quickly log daily emotions, thoughts, and memories through an intuitive and calming interface.

The app helps users develop emotional awareness and self-reflection habits by providing easy mood logging with multimedia support and insightful analytics to track emotional patterns over time.

Target market: Individuals focused on mental wellness, self-care, and personal growth who want a simple yet comprehensive mood tracking solution.

## 2. Core Features

### 2.1 User Roles
Single-user application - no role distinction required. Users access all features directly without registration barriers.

### 2.2 Feature Module
Our mood journal app consists of the following main pages:
1. **Home page**: Quick entry creation, mood selector, recent entries preview
2. **New Entry page**: Emotion selection, text input, photo/voice attachment, save functionality
3. **History page**: Timeline view, calendar navigation, entry search and filtering
4. **Trends page**: Mood analytics dashboard with charts and insights
5. **Settings page**: App preferences, data export, theme customization

### 2.3 Page Details

| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Home page | Quick Entry Widget | Display prominent "New Entry" button with current date, show mood selector shortcuts |
| Home page | Recent Entries | Show last 3-5 entries with mood icons, dates, and preview text |
| Home page | Daily Streak | Display consecutive days logged and motivational messaging |
| New Entry page | Emotion Selector | Present 8-10 primary emotions with color-coded icons (happy, sad, anxious, calm, excited, frustrated, peaceful, overwhelmed) |
| New Entry page | Text Input | Provide expandable text area with character count and writing prompts |
| New Entry page | Media Attachments | Enable photo capture/upload and voice note recording with preview functionality |
| New Entry page | Save & Actions | Save entry, set reminders, add tags, cancel with confirmation |
| History page | Timeline View | Display chronological list of entries with mood indicators and search functionality |
| History page | Calendar View | Show monthly calendar with mood color-coding and entry count per day |
| History page | Entry Details | Open full entry view with edit/delete options and sharing capabilities |
| Trends page | Mood Line Chart | Visualize mood trends over time with selectable date ranges (week/month/year) |
| Trends page | Emotion Breakdown | Display pie chart showing percentage distribution of logged emotions |
| Trends page | Word Cloud | Generate visual representation of frequently used words from journal entries |
| Trends page | Insights Panel | Show statistics like most common mood, longest streak, and personalized observations |
| Settings page | Preferences | Configure daily reminders, privacy settings, and data backup options |
| Settings page | Theme Options | Select color schemes and customize the calming aesthetic |

## 3. Core Process

**Daily Logging Flow:**
User opens app → Sees home page with quick entry option → Taps "New Entry" → Selects current emotion from visual grid → Writes optional text reflection → Optionally adds photo or voice note → Saves entry → Returns to home page with updated recent entries

**History Review Flow:**
User navigates to History page → Chooses between timeline or calendar view → Scrolls through past entries or clicks specific dates → Taps entry to view full details → Can edit or delete if needed

**Analytics Exploration Flow:**
User visits Trends page → Views mood line chart to see patterns → Explores emotion pie chart for distribution insights → Examines word cloud for reflection themes → Reviews insights panel for personalized statistics

```mermaid
graph TD
    A[Home Page] --> B[New Entry Page]
    A --> C[History Page]
    A --> D[Trends Page]
    A --> E[Settings Page]
    B --> A
    C --> F[Entry Details]
    F --> C
    F --> B
    C --> G[Calendar View]
    G --> C
    D --> H[Chart Details]
    H --> D
```

## 4. User Interface Design

### 4.1 Design Style
- **Primary colors**: Soft pastels - lavender (#E6E6FA), sage green (#9CAF88), warm beige (#F5F5DC)
- **Secondary colors**: Muted blues (#B0C4DE), gentle pinks (#F0E6FF), cream whites (#FFFEF7)
- **Button style**: Rounded corners (12px radius), soft shadows, gentle hover animations
- **Font**: Inter or Poppins, 16px base size, 14px for secondary text, 20px+ for headings
- **Layout style**: Card-based design with generous white space, floating action buttons, bottom navigation
- **Icons**: Soft, rounded emoji-style emotions with subtle gradients and calming nature-inspired elements

### 4.2 Page Design Overview

| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Home page | Quick Entry Widget | Large, centered circular button with soft gradient (#E6E6FA to #F0E6FF), floating shadow, "+ New Entry" text |
| Home page | Recent Entries | Horizontal scrollable cards with rounded corners, mood color accent bars, fade-in animations |
| New Entry page | Emotion Selector | 3x3 grid of large emotion buttons with custom icons, gentle press animations, selected state highlighting |
| New Entry page | Text Input | Minimalist text area with soft border, placeholder prompts, character counter in muted color |
| History page | Timeline View | Vertical card layout with left-aligned mood indicators, subtle divider lines, infinite scroll |
| History page | Calendar View | Clean monthly grid with color-coded dots for mood intensity, smooth month transitions |
| Trends page | Charts | Soft-colored charts with rounded elements, gentle animations on load, interactive tooltips |
| Settings page | Options List | Simple list items with toggle switches, soft dividers, consistent spacing |

### 4.3 Responsiveness
Mobile-first design optimized for touch interaction with responsive breakpoints for tablet and desktop viewing. Touch targets minimum 44px, swipe gestures for navigation, and adaptive layouts that maintain the calming aesthetic across all screen sizes.