"use client";

import { useState } from "react";
import { saveClass } from "@/app/actions/classes";
import { ActionForm } from "@/components/action-form";
import { FieldError } from "@/components/field";
import { Field, GradeSelect } from "@/components/fields";
import { addDays, compareLessons, formatDate, isValidDate } from "@/lib/dates";
import type { Dict } from "@/lib/i18n/en";
import { MODES, type Class, type Lesson, type Mode } from "@/lib/types";

function LessonsField({ form, locale, initial }: {
  form: Dict["form"];
  locale: string;
  initial: Lesson[];
}) {
  const [lessons, setLessons] = useState(initial);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("16:00");
  const [weeks, setWeeks] = useState("1");

  function add() {
    const count = Math.min(Math.max(Number(weeks) || 1, 1), 52);
    const added = Array.from({ length: count }, (_, i) => ({ date: addDays(date, i * 7), time }));
    const byKey = new Map([...lessons, ...added].map((l) => [`${l.date} ${l.time}`, l]));
    setLessons([...byKey.values()].sort(compareLessons));
  }

  return (
    <fieldset className="rounded-md border border-line p-4">
      <legend className="px-1 text-sm font-semibold">{form.lessons}</legend>
      <input type="hidden" name="lessons" value={JSON.stringify(lessons)} />
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <Field label={form.date}>
          <input type="date" data-field="lessons" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label={form.time}>
          <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
        <Field label={form.weeks}>
          <input
            type="number" min={1} max={52} className="input"
            value={weeks} onChange={(e) => setWeeks(e.target.value)}
          />
        </Field>
        <button type="button" className="btn btn-quiet" onClick={add} disabled={!isValidDate(date) || !time}>
          {form.addLessons}
        </button>
      </div>
      {lessons.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{form.noLessons}</p>
      ) : (
        <ul className="mt-4 flex max-h-56 flex-wrap gap-2 overflow-y-auto">
          {lessons.map((lesson) => (
            <li
              key={`${lesson.date} ${lesson.time}`}
              className="flex items-center rounded-md bg-tint pl-3 text-sm tabular-nums"
            >
              {formatDate(lesson.date, locale)}, {lesson.time}
              <button
                type="button"
                className="px-3 py-1.5 text-lg leading-none text-muted hover:text-danger"
                aria-label={`${form.removeLesson}: ${lesson.date} ${lesson.time}`}
                onClick={() => setLessons(lessons.filter((l) => l !== lesson))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <FieldError name="lessons" />
    </fieldset>
  );
}

export function ClassForm({ cls, form, modes, locale }: {
  cls?: Class;
  form: Dict["form"];
  modes: Dict["modes"];
  locale: string;
}) {
  const [mode, setMode] = useState<Mode>(cls?.mode ?? "online");
  return (
    <ActionForm
      action={saveClass.bind(null, cls?.id ?? null)}
      submitLabel={cls ? form.save : form.createClass}
      pendingLabel={form.saving}
    >
      <Field name="title" label={form.classTitle}>
        <input name="title" className="input" defaultValue={cls?.title} />
      </Field>
      <Field name="description" label={form.description}>
        <textarea name="description" rows={3} className="input" defaultValue={cls?.description} />
      </Field>
      <Field name="goal" label={form.goal} hint={form.goalHint}>
        <input name="goal" className="input" defaultValue={cls?.goal} />
      </Field>
      <Field name="topics" label={form.topics} hint={form.topicsHint}>
        <textarea name="topics" rows={5} className="input" defaultValue={cls?.topics.join("\n")} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="grade" label={form.grade}><GradeSelect defaultValue={cls?.grade} /></Field>
        <Field name="capacity" label={form.capacity}>
          <input name="capacity" type="number" min={1} max={50} className="input" defaultValue={cls?.capacity ?? 8} />
        </Field>
        <Field name="durationMinutes" label={form.duration}>
          <input
            name="durationMinutes" type="number" min={15} max={300} step={5} className="input"
            defaultValue={cls?.durationMinutes ?? 60}
          />
        </Field>
        <Field name="price" label={form.price} hint={form.priceHint}>
          <input name="price" type="number" min={1} className="input" defaultValue={cls?.price ?? ""} />
        </Field>
        <Field name="mode" label={form.mode}>
          <select name="mode" className="input" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            {MODES.map((option) => <option key={option} value={option}>{modes[option]}</option>)}
          </select>
        </Field>
        <div className={mode === "online" ? "hidden" : undefined}>
          <Field name="location" label={form.location} hint={form.locationHint}>
            <input name="location" className="input" defaultValue={cls?.location} />
          </Field>
        </div>
      </div>
      <LessonsField form={form} locale={locale} initial={cls?.lessons ?? []} />
    </ActionForm>
  );
}
