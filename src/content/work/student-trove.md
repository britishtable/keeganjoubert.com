---
name: "Student Trove"
color: "var(--trove)"
icon: "/icons/studenttrove.png"
summary: "Two study apps on Google Play, built by a student for students."
links:
  - { label: "Study Planner on Google Play", url: "https://play.google.com/store/apps/details?id=dev.britishtable.studenttrove" }
  - { label: "Study Lab on Google Play", url: "https://play.google.com/store/apps/details?id=dev.britishtable.studylab" }
  - { label: "studenttrove.co.za", url: "https://studenttrove.co.za/" }
  - { label: "Showcase on GitHub", url: "https://github.com/britishtable/student-trove" }
app: { url: "https://studenttrove.co.za/", category: "EducationalApplication", os: "Android, Web" }
---

## The problem

I'm a student. Every planner I tried was either thin on features or expensive. The free ones covered a
timetable and a to-do list and stopped there. The ones that did more wanted a subscription priced for working adults.

## What already existed, and where it fell short

The gap wasn't any single feature. It was that nothing handled the way a semester actually runs: rotating
timetables, absence limits per course, weighted marks, and a pile of deadlines that all land in the same week.

## What I built

**Study Planner** is the main app: timetable, tasks, grades and attendance in one place.

- **Timetable** with conflict detection and Week A / Week B schedules that resolve from a semester start date.
- **Smart Import:** a photo, PDF or pasted text becomes classes and tasks, which you check before saving.
- **Recurring tasks** with multiple reminders, snoozing, per-occurrence edits and task dependencies.
- **Attendance** per course, with the absences you're allowed and a warning before you run out.
- **Grades** with weighted categories, several grading systems and what-if projections.
- **Workload heatmap** showing which days are busiest.
- **Accessibility:** four colour-vision palettes, high contrast, text scaling and reduced motion.

**Study Lab** came second: write notes in one of four templates and it builds flashcards, quizzes, fill-in-the-blanks
and match pairs from them, with a mistake bank and mastery scores per subject.

Both are Flutter apps on Android and the web, with Supabase and RevenueCat behind them.

## Decisions

- **Student first.** Every feature had to earn its place by fixing something about my own semester.
- **Far more features, cheap premium.** The core planner is free. Premium (Smart Import beyond one free import,
  advanced insights, the workload heatmap and the study-session planner) is priced for students.
- **Same design across both apps,** so they feel like one product.

## Results

- Study Planner: **4.8★ on Google Play** and nearly 4,000 downloads.
- Study Lab: 100+ downloads.
