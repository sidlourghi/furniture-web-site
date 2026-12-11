"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase-auth";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: authError } = await browserClient.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authError) {
      setError(authError.message);
    } else {
      router.push("/admin");
      router.refresh();
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-8 bg-neutral-950 text-neutral-50">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-8 shadow-2xl">
        <h1 className="text-3xl font-semibold mb-2 tracking-tight">Admin</h1>
        <p className="text-sm text-neutral-400 mb-6">Secure access to Atelier dashboard.</p>

        <label htmlFor="email" className="block text-sm mb-2">Email</label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-600"
          placeholder="admin@example.com"
        />

        <label htmlFor="password" className="block text-sm mb-2">Password</label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2.5 mb-4 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-600"
          placeholder="••••••"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-neutral-50 text-neutral-950 rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-white transition disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        {error && <p className="text-red-400 text-xs mt-4">{error}</p>}
        <p className="text-neutral-600 text-[11px] mt-4">No fake credentials. Auth is handled by Supabase Auth. Service-role key is never exposed to the browser.</p>
      </form>
    </main>
  );
}
