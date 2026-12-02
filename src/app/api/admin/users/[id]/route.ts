import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isSuperAdminEmail } from "@/lib/admin";

// Permanently delete one user and everything that hangs off them (shops,
// listings, orders, sessions, linked accounts - all ON DELETE CASCADE in
// prisma/schema.prisma; Feedback rows stay, with userId set to NULL).
// Superadmin-only, checked here server-side - the DeleteUserButton that calls
// this is only shown to the superadmin, but that is a convenience, not the
// gate. Refuses the superadmin account itself and any user with a live
// Stripe subscription (cancel that in Stripe first). The Stripe customer
// record itself is left untouched so invoices stay on file.
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const viewer = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!viewer || !isSuperAdminEmail(viewer.email)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const target = await prisma.user.findUnique({ where: { id: params.id } });
  if (!target) {
    return NextResponse.json({ error: "user not found" }, { status: 404 });
  }
  if (isSuperAdminEmail(target.email)) {
    return NextResponse.json({ error: "the superadmin account can't be deleted" }, { status: 400 });
  }
  if (target.id === viewer.id) {
    return NextResponse.json({ error: "you can't delete your own account here" }, { status: 400 });
  }
  if (target.subscriptionStatus && ["active", "trialing", "past_due"].includes(target.subscriptionStatus)) {
    return NextResponse.json(
      { error: "this user has a live subscription - cancel it in Stripe first" },
      { status: 400 }
    );
  }

  await prisma.user.delete({ where: { id: target.id } });
  return NextResponse.json({ ok: true });
}
