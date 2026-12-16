"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import * as db from "@/lib/db";
import {
  applicationSchema, classSchema, fail, parseForm, sponsorshipSchema, type FormState,
} from "@/lib/forms";

/** Shows the error if there is one, otherwise refreshes what is on screen. */
async function finish(result: db.Result): Promise<FormState> {
  if (result.error) return fail(result.error);
  revalidatePath("/", "layout");
  return {};
}

export async function saveClass(classId: string | null, _: FormState, data: FormData): Promise<FormState> {
  const teacher = await requireUser("teacher");
  const { values, failure } = await parseForm(classSchema, data);
  if (failure) return failure;
  let id = classId;
  if (id) {
    const result = await db.updateClass(teacher.id, id, values);
    if (result.error) {
      return fail(result.error, result.error === "capacityBelowActive" ? "capacity" : undefined);
    }
  } else {
    id = (await db.createClass(teacher.id, values)).id;
  }
  revalidatePath("/", "layout");
  redirect(`/dashboard/classes/${id}`);
}

export async function applyToClass(_: FormState, data: FormData): Promise<FormState> {
  const student = await requireUser("student");
  const { values, failure } = await parseForm(applicationSchema, data);
  if (failure) return failure;
  return finish(await db.createApplication({ ...values, studentId: student.id }));
}

export async function approveApplication(id: string): Promise<FormState> {
  const teacher = await requireUser("teacher");
  return finish(await db.setApplicationStatus(teacher.id, id, "approved"));
}

export async function rejectApplication(id: string): Promise<FormState> {
  const teacher = await requireUser("teacher");
  return finish(await db.setApplicationStatus(teacher.id, id, "rejected"));
}

export async function removeStudent(id: string): Promise<FormState> {
  const teacher = await requireUser("teacher");
  return finish(await db.setApplicationStatus(teacher.id, id, "removed"));
}

export async function offerSponsorship(_: FormState, data: FormData): Promise<FormState> {
  const business = await requireUser("business");
  const { values, failure } = await parseForm(sponsorshipSchema, data);
  if (failure) return failure;
  return finish(await db.createSponsorship({ ...values, businessId: business.id }));
}

export async function acceptSponsorship(id: string): Promise<FormState> {
  const teacher = await requireUser("teacher");
  return finish(await db.decideSponsorship(teacher.id, id, "accepted"));
}

export async function declineSponsorship(id: string): Promise<FormState> {
  const teacher = await requireUser("teacher");
  return finish(await db.decideSponsorship(teacher.id, id, "declined"));
}
