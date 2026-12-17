import {
  loginSchema,
  nameSchema,
  passwordSchema,
  recoveryCodeSchema,
  recoverySchema,
  registerSchema,
  whatsappSchema,
} from "@/schemas/account-schema";
import { preferencesSchema } from "@/schemas/settings-schema";
import type {
  AppNotification,
  Me,
  MyInvitation,
  PasswordChangeInput,
  ProfileInput,
  RecoveryResetInput,
  RecoveryVerifyInput,
  SeenInput,
} from "@/types/api";

import { newId, type DbPerson, type ExampleDb } from "./example-db.mock";
import { readImage } from "./example-files.mock";
import { passwordMark } from "./example-password.mock";
import { byCursor, parse } from "./example-query.mock";
import {
  created,
  fail,
  failField,
  noContent,
  ok,
  route,
  type ExampleRoute,
} from "./example-router.mock";
import {
  adminIds,
  notify,
  personRef,
  toTaskRef,
} from "./example-rules.mock";
import { DEFAULT_PREFERENCES } from "./example-seed.mock";

export const TEAM_NAME = "Looma";
/** Nada é enviado de verdade: este código sempre vale nos dados de exemplo. */
export const EXAMPLE_RECOVERY_CODE = "123456";

const AVATAR_LIMIT = 2 * 1024 * 1024;

const toMe = (person: DbPerson): Me => ({
  id: person.id,
  name: person.name,
  email: person.email,
  whatsapp: person.whatsapp,
  avatarUrl: person.avatarUrl,
  hasPassword: person.passwordMark !== null,
  membership: person.level ? { teamName: TEAM_NAME, level: person.level } : null,
  preferences: person.preferences,
});

const byEmail = (db: ExampleDb, email: string) =>
  db.people.find((person) => person.email === email.trim().toLowerCase());

function myInvitation(db: ExampleDb, me: DbPerson, id: string) {
  const invitation = db.invitations.find((item) => item.id === id);
  if (!invitation) fail("INVITATION_CLOSED");
  if (invitation.personId !== me.id) fail("NOT_FOUND");
  db.invitations = db.invitations.filter((item) => item !== invitation);
}

// Os códigos pedidos e os erros de cada um (ACE-25 e ACE-28).
const recoveries = new Map<string, { errors: number; token: string | null }>();

const myNotifications = (db: ExampleDb, me: DbPerson) =>
  db.notifications
    .filter(({ toId }) => toId === me.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

const unseenCount = (db: ExampleDb, me: DbPerson) => ({
  count: myNotifications(db, me).filter(({ seen }) => !seen).length,
});

export const accountRoutes: ExampleRoute[] = [
  route("POST", "/auth/register", "public", ({ db, body, now }) => {
    const input = parse(registerSchema, body);
    if (byEmail(db, input.email)) fail("EMAIL_IN_USE");
    const person: DbPerson = {
      id: newId(),
      name: input.name,
      email: input.email.toLowerCase(),
      whatsapp: input.whatsapp,
      avatarUrl: null,
      passwordMark: passwordMark(input.password),
      usesGoogle: false,
      registeredAt: new Date(now).toISOString(),
      level: null,
      wasMember: false,
      preferences: { ...DEFAULT_PREFERENCES },
    };
    db.people.push(person);
    db.sessionId = person.id;
    return created(toMe(person));
  }),

  route("POST", "/auth/login", "public", ({ db, body }) => {
    const { email, password } = parse(loginSchema, body);
    const person = byEmail(db, email);
    if (!person || person.passwordMark !== passwordMark(password))
      fail("INVALID_CREDENTIALS");
    db.sessionId = person.id;
    return ok(toMe(person));
  }),

  route("POST", "/auth/logout", "user", ({ db }) => {
    db.sessionId = null;
    return noContent();
  }),

  route("POST", "/auth/password-recovery", "public", ({ body }) => {
    const { email } = parse(recoverySchema, body);
    // A resposta é a mesma com ou sem cadastro (ACE-24).
    recoveries.set(email.toLowerCase(), { errors: 0, token: null });
    return { status: 202 };
  }),

  route("POST", "/auth/password-recovery/verify", "public", (request) => {
    const { email } = request.body as RecoveryVerifyInput;
    const { code } = parse(recoveryCodeSchema, request.body);
    const recovery = recoveries.get(email.toLowerCase());
    if (!recovery || recovery.errors >= 5) fail("INVALID_CODE");
    if (code !== EXAMPLE_RECOVERY_CODE || !byEmail(request.db, email)) {
      recovery.errors += 1;
      fail("INVALID_CODE");
    }
    recovery.token = newId();
    return ok({
      resetToken: recovery.token,
      expiresAt: new Date(request.now + 10 * 60_000).toISOString(),
    });
  }),

  route("POST", "/auth/password-recovery/reset", "public", ({ db, body }) => {
    const { resetToken, newPassword } = body as RecoveryResetInput;
    parse(passwordSchema, newPassword);
    const entry = [...recoveries].find(([, { token }]) => token === resetToken);
    const person = entry && byEmail(db, entry[0]);
    if (!entry || !person) fail("INVALID_CODE");
    person.passwordMark = passwordMark(newPassword);
    recoveries.delete(entry[0]);
    db.sessionId = null;
    return noContent();
  }),

  route("GET", "/me", "user", ({ me }) => ok(toMe(me))),

  route("PATCH", "/me", "user", ({ me, body }) => {
    const input = body as ProfileInput;
    if (input.name !== undefined) me.name = parse(nameSchema, input.name);
    if (input.whatsapp !== undefined)
      me.whatsapp = parse(whatsappSchema, input.whatsapp);
    return ok(toMe(me));
  }),

  route("PUT", "/me/avatar", "user", ({ me, body }) => {
    me.avatarUrl = readImage(body, AVATAR_LIMIT);
    return ok(toMe(me));
  }),

  route("DELETE", "/me/avatar", "user", ({ me }) => {
    me.avatarUrl = null;
    return noContent();
  }),

  route("PUT", "/me/password", "user", ({ me, body }) => {
    const { currentPassword = "", newPassword } = body as PasswordChangeInput;
    if (me.passwordMark && me.passwordMark !== passwordMark(currentPassword))
      fail("INVALID_CURRENT_PASSWORD");
    parse(passwordSchema, newPassword);
    if (me.passwordMark === passwordMark(newPassword))
      failField(
        "newPassword",
        "SAME_PASSWORD",
        "A nova senha precisa ser diferente da atual.",
      );
    me.passwordMark = passwordMark(newPassword);
    return noContent();
  }),

  route("PUT", "/me/preferences", "user", ({ me, body }) => {
    me.preferences = parse(preferencesSchema, body);
    return ok(me.preferences);
  }),

  route("GET", "/me/invitations", "user", ({ db, me }) =>
    ok(
      db.invitations
        .filter(({ personId }) => personId === me.id)
        .map(
          ({ id, invitedAt }): MyInvitation => ({
            id,
            teamName: TEAM_NAME,
            invitedAt,
          }),
        ),
    ),
  ),

  route("POST", "/me/invitations/:id/accept", "user", (request) => {
    const { db, me, now, params } = request;
    if (me.level) fail("ALREADY_MEMBER");
    myInvitation(db, me, params.id);
    me.level = "dev";
    me.wasMember = true;
    notify(db, now, me, adminIds(db), {
      kind: "invitation_accepted",
      message: `${me.name} aceitou o convite e entrou no time.`,
      personId: me.id,
    });
    return ok(toMe(me));
  }),

  route("POST", "/me/invitations/:id/decline", "user", (request) => {
    const { db, me, now, params } = request;
    myInvitation(db, me, params.id);
    notify(db, now, me, adminIds(db), {
      kind: "invitation_declined",
      message: `${me.name} recusou o convite.`,
      personId: me.id,
    });
    return noContent();
  }),

  route("GET", "/notifications", "user", ({ db, me, query }) => {
    const page = byCursor(myNotifications(db, me), query, ({ id }) => id);
    return ok({
      ...page,
      items: page.items.map((item): AppNotification => {
        const task = db.tasks.find(({ number }) => number === item.taskNumber);
        return {
          id: item.id,
          kind: item.kind,
          message: item.message,
          task: task ? toTaskRef(task) : null,
          person: item.personId ? personRef(db, item.personId) : null,
          createdAt: item.createdAt,
          seen: item.seen,
        };
      }),
    });
  }),

  route("GET", "/notifications/unseen-count", "user", ({ db, me }) =>
    ok(unseenCount(db, me)),
  ),

  route("POST", "/notifications/seen", "user", ({ db, me, body }) => {
    const { until } = body as SeenInput;
    for (const item of myNotifications(db, me))
      if (item.createdAt <= until) item.seen = true;
    return ok(unseenCount(db, me));
  }),
];
