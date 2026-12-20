import { FunctionsFetchError, FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

/**
 * Calls one of the app's own server endpoints (src/routes/api/<name>.ts) with the signed-in
 * user's token. Returns the same { data, error } shape as supabase.functions.invoke, so
 * callers keep their error handling (FunctionsHttpError carries the Response in `context`).
 */
export async function invokeApi<T = any>(
  name: string,
  options: { body?: unknown } = {},
): Promise<{ data: T | null; error: FunctionsHttpError | FunctionsFetchError | null }> {
  try {
    const { data: session } = await supabase.auth.getSession();
    const token = session.session?.access_token;
    const isForm = typeof FormData !== "undefined" && options.body instanceof FormData;
    const res = await fetch(`/api/${name}`, {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(isForm ? {} : { "Content-Type": "application/json" }),
      },
      body: isForm ? (options.body as FormData) : JSON.stringify(options.body ?? {}),
    });
    if (!res.ok) return { data: null, error: new FunctionsHttpError(res) };
    const type = res.headers.get("content-type") ?? "";
    const data = type.includes("application/json") ? await res.json() : await res.text();
    return { data: data as T, error: null };
  } catch (e) {
    return { data: null, error: new FunctionsFetchError(e) };
  }
}
