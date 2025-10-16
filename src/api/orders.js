const BASE = (import.meta.env.VITE_API_URL || "http://localhost:1337").replace(/\/+$/, "");
export async function createOrder({token,items,subtotal,shipping,total}) {
  const r = await fetch(`${BASE}/api/orders`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", Authorization:`Bearer ${token}` },
    body: JSON.stringify({ data:{ items, subtotal, shipping, total, orderStatus:"pending" }})
  });
  const d = await r.json(); if(!r.ok) throw new Error(d?.error?.message||"Order failed"); return d;
}
