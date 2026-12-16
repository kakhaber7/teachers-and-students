# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students** in Grades 1 to 12 look for a class and apply to join it.
- **Teachers** publish classes, set the number of places, approve or decline applications, and follow their timetable.
- **Businesses** sponsor teachers and are shown on their profiles and classes.

Undecided: which group comes first when a design choice has to favor one.

## Product Purpose

TutorBridge is a bridge between students and teachers in Georgia. A student applies to a specific class with a specific teacher. Once the teacher approves, the two are connected: the class appears in the student's timetable, contact details are shared, and a private chat opens.

## Positioning

Everything is visible upfront. Topics, the final goal, the timetable and the free places are clear before a student applies.

## Operating Context

- Anyone can browse teachers and classes. An account is needed only to apply, teach or sponsor.
- Lessons take place online or in person, on specific dates, in Georgian local time.
- Payment for classes and sponsorships is arranged outside the site.

## Capabilities and Constraints

- Each class has a grade, topics, a final goal, lesson length, lesson dates, a number of places and an optional monthly price in lari.
- A full class does not accept applications.
- A business offers sponsorship, and it appears only after the teacher accepts. A teacher can have several sponsors.
- Chat is one to one, between a teacher and an approved student.
- Phone and email stay hidden until the teacher approves the student.
- The site runs on mock data (`data/data.json`). MongoDB and Google sign-in are planned and not connected.
- Text written by users, such as class descriptions, is not translated.
- In Georgian, a class is "ჯგუფი" and a school grade is "კლასი".

## Brand Commitments

- The name TutorBridge is final.

## Evidence on Hand

- `data/data.json` holds fictional teachers, classes, students and companies.
- There are no real users, testimonials, photos, company logos or usage numbers. Do not invent them.

## Product Principles

1. Show what matters about a class before asking for an application.
2. The teacher decides who joins and who sponsors them.
3. Keep contact details private until the teacher approves.
4. English and Georgian are equal. Every screen must work in both.

## Accessibility & Inclusion

- WCAG AA: readable contrast, full keyboard use and screen reader support.
- Every screen must work well on phones.
