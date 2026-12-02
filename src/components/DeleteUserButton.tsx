"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

// Permanently delete one user - only ever rendered for the superadmin (see
// admin/users/[id]/page.tsx); the DELETE route re-checks that server-side.
export function DeleteUserButton({ userId, email }: { userId: string; email: string }) {
  const [deleting, setDeleting] = useState(false);
  const router = useRouter();

  async function handleClick() {
    const confirmed = confirm(
      `Permanently delete ${email}? This removes their account, shop, listings and orders and cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/admin");
        router.refresh();
      } else {
        const body = await res.json().catch(() => null);
        alert(body?.error ?? "Couldn't delete that - try again in a moment.");
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <button
      onClick={handleClick}
      disabled={deleting}
      style={{
        background: "none",
        border: "1px solid var(--loss)",
        borderRadius: 6,
        padding: "4px 10px",
        fontSize: "0.8rem",
        color: "var(--loss)",
        cursor: deleting ? "default" : "pointer",
      }}
    >
      {deleting ? "Deleting..." : "Delete user"}
    </button>
  );
}
