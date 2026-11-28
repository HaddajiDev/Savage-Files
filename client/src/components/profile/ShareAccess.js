import { useEffect, useRef, useState } from "react"
import { useDispatch } from "react-redux"
import { GetFileShares, ShareFile, UnshareFile } from "../../redux/userSlice"
import Icon from "./Icon"
import { relativeTime } from "./fileUtils"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_PEOPLE = 20

function splitEmails(text) {
  return text.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean)
}

function ShareAccess({ file, ownEmail, onToast }) {
  const dispatch = useDispatch()
  const inputRef = useRef(null)
  const [shares, setShares] = useState(null)
  const [pending, setPending] = useState([])
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    setShares(null)
    dispatch(GetFileShares(file.ID)).then((r) => {
      if (!active) return
      setShares(GetFileShares.fulfilled.match(r) ? r.payload.shares : [])
    })
    return () => {
      active = false
    }
  }, [file.ID, dispatch])

  const existing = new Set((shares || []).map((s) => s.email))
  const own = (ownEmail || "").toLowerCase()

  const addPending = (values) => {
    const next = [...pending]
    let problem = ""
    let invalid = null
    values.forEach((email) => {
      if (!EMAIL_PATTERN.test(email)) {
        problem = `"${email}" isn't a valid email`
        invalid = invalid || email
      } else if (email === own) problem = "You already have access to your own file"
      else if (existing.has(email)) problem = `${email} already has access`
      else if (!next.includes(email)) next.push(email)
    })
    setPending(next)
    setError(problem)
    return { next, invalid }
  }

  const commitText = () => {
    const values = splitEmails(text)
    if (!values.length) return pending
    const { next, invalid } = addPending(values)
    setText(invalid || "")
    return invalid ? null : next
  }

  const onTextChange = (value) => {
    if (/[\s,;]/.test(value)) {
      const parts = value.split(/[\s,;]+/)
      const rest = parts.pop()
      const complete = parts.map((p) => p.trim().toLowerCase()).filter(Boolean)
      const invalid = complete.length ? addPending(complete).invalid : null
      setText(invalid || rest)
      return
    }
    setText(value)
    if (error) setError("")
  }

  const onKeyDown = (e) => {
    if ((e.key === "Enter" || e.key === "Tab") && text.trim()) {
      if (e.key === "Enter") e.preventDefault()
      commitText()
    } else if (e.key === "Backspace" && !text && pending.length) {
      setPending((p) => p.slice(0, -1))
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    const emails = commitText()
    if (!emails) return
    if (emails.length === 0) {
      inputRef.current?.focus()
      return
    }
    if ((shares?.length || 0) + emails.length > MAX_PEOPLE) {
      setError(`A file can be shared with up to ${MAX_PEOPLE} people`)
      return
    }
    setBusy(true)
    setError("")
    const result = await dispatch(ShareFile({ fileId: file.ID, emails }))
    setBusy(false)
    if (ShareFile.fulfilled.match(result)) {
      setShares(result.payload.shares)
      setPending([])
      onToast(emails.length === 1 ? `Shared with ${emails[0]}` : `Shared with ${emails.length} people`)
    } else {
      setError(result.payload?.error || "Couldn't share the file. Try again.")
    }
  }

  const remove = async (share) => {
    const result = await dispatch(UnshareFile({ fileId: file.ID, shareId: share.id }))
    if (UnshareFile.fulfilled.match(result)) {
      setShares(result.payload.shares)
      onToast(`${share.email} no longer has access`)
    } else {
      onToast("Couldn't remove access. Try again.", { tone: "error" })
    }
  }

  return (
    <section className="pf-people" aria-labelledby="pf-people-title">
      <div className="pf-people-head">
        <Icon name="users" size={16} />
        <h3 id="pf-people-title">People with access</h3>
        {shares?.length > 0 && <span className="pf-nav-count">{shares.length}</span>}
      </div>
      <p className="pf-people-sub">They'll find it under Shared with me after signing in with that email. No account yet? It appears once they sign up.</p>

      <form className="pf-people-form" onSubmit={submit}>
        <div className={`pf-people-input ${error ? "is-invalid" : ""}`} onClick={() => inputRef.current?.focus()}>
          {pending.map((email) => (
            <span key={email} className="pf-email-chip">
              {email}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setPending((p) => p.filter((x) => x !== email))
                }}
                aria-label={`Remove ${email}`}
              >
                <Icon name="close" size={11} />
              </button>
            </span>
          ))}
          <input
            ref={inputRef}
            type="text"
            inputMode="email"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={text}
            onChange={(e) => onTextChange(e.target.value)}
            onKeyDown={onKeyDown}
            onBlur={() => text.trim() && commitText()}
            placeholder={pending.length ? "" : "Add emails"}
            aria-label="Email addresses to share with"
            aria-invalid={!!error || undefined}
            aria-describedby={error ? "pf-people-error" : undefined}
          />
        </div>
        <button type="submit" className="pf-btn pf-btn--primary" disabled={busy || (!pending.length && !text.trim())}>
          {busy ? <span className="pf-spin st-spin" /> : <Icon name="users" size={15} />}
          Share
        </button>
      </form>
      {error && <p className="pf-people-error" id="pf-people-error" role="alert">{error}</p>}

      {shares === null ? (
        <span className="pf-skel pf-people-skel" aria-hidden="true" />
      ) : shares.length > 0 ? (
        <ul className="pf-people-list">
          {shares.map((s) => (
            <li key={s.id}>
              <span className="pf-people-avatar" aria-hidden="true">{s.email.charAt(0).toUpperCase()}</span>
              <span className="pf-people-text">
                <span className="pf-people-email" title={s.email}>{s.email}</span>
                <span className="pf-people-meta">
                  {s.seen ? "Has seen it" : "Not opened yet"}, shared {relativeTime(s.sharedAt)}
                </span>
              </span>
              <button className="pf-icon-btn pf-icon-btn--danger" onClick={() => remove(s)} aria-label={`Remove access for ${s.email}`} title="Remove access">
                <Icon name="close" size={15} />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

export default ShareAccess
