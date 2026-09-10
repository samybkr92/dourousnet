/**
 * Sign out, without making the reader wait for the network.
 *
 * The three sign-out buttons each did this:
 *
 *   await fetch('/api/auth/logout', { method: 'POST' })
 *   window.location.assign('/')
 *
 * which costs a full server round trip BEFORE anything visible happens, and
 * then a cold document load on top of it. On a phone on 4G that is easily a
 * second of a button that looks broken — and the await buys nothing: the
 * response body is never read, and the only thing that matters, the cookies
 * being cleared, is decided by the server whether or not this tab is still
 * listening for the answer.
 *
 * `keepalive` is exactly the flag for that case. It tells the browser to run
 * the request to completion even though the page that started it is being
 * torn down, so navigation can begin in the same tick. The logout still
 * lands; the reader just is not made to watch it.
 */
export function signOut(): void {
  // Cleared first, and synchronously: navigation is about to begin.
  try {
    localStorage.removeItem('dn_last_email')
  } catch {
    // Private windows throw on storage access. Signing out still has to work.
  }

  try {
    void fetch('/api/auth/logout', { method: 'POST', keepalive: true })
  } catch {
    // Even if the request cannot be dispatched, leave: a session the client
    // has abandoned beats a button that does nothing.
  }

  // assign(), not router.push(): the client still holds every cached server
  // component for the signed-in view, so this has to be a real document load
  // or the reader lands back on their dashboard holding dead cookies.
  window.location.assign('/')
}
