import React from "react";
import { useHydrated } from "@shared/hooks/useHydrated";

import Button from "@shared/ui/Button/Button";
import ButtonLink from "@shared/ui/Button/ButtonLink";
import Checkbox from "@shared/ui/Field/Checkbox";
import SelectField from "@shared/ui/Field/SelectField";
import Textarea from "@shared/ui/Field/Textarea";
import TextField from "@shared/ui/Field/TextField";
import Page from "@shared/ui/Page/Page";
import styles from "@app/development/components.module.css";

const THEMES = [
  { value: "neutral", label: "Neutral" },
  { value: "blue", label: "Blue / editorial" },
] as const;
const CONTACT_METHODS = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
] as const;

const ComponentPreview = (): React.JSX.Element => {
  const hydrated = useHydrated();
  const [theme, setTheme] = React.useState("neutral");
  const [name, setName] = React.useState("");
  const [note, setNote] = React.useState("");
  const [method, setMethod] = React.useState("email");
  const [checked, setChecked] = React.useState(false);
  const [error, setError] = React.useState("");
  const [result, setResult] = React.useState("");
  const [clicks, setClicks] = React.useState(0);

  React.useEffect(() => {
    document.documentElement.dataset.previewTheme = theme;

    return () => {
      delete document.documentElement.dataset.previewTheme;
    };
  }, [theme]);

  const validateExample = (event: React.SubmitEvent<HTMLFormElement>): void => {
    event.preventDefault();

    if (!name.trim()) {
      setError("Enter a name to continue.");
      setResult("");
      document.getElementById("preview-name")?.focus();

      return;
    }

    setError("");
    setResult("Example validated. Nothing was sent.");
  };

  return (
    <Page
      title="Component preview"
      description="Local development only. These controls do not send requests."
    >
      <div className={styles.themeControl}>
        <SelectField label="Preview theme" value={theme} onChange={setTheme} options={THEMES} />
      </div>
      <div>
        <ButtonLink to="/dev/states" variant="secondary">
          View request states
        </ButtonLink>
      </div>
      <div className={styles.columns}>
        <section className={styles.section} aria-labelledby="actions-title">
          <h2 id="actions-title">Actions</h2>
          <p>Buttons perform actions. Links move between pages.</p>
          <div className={styles.actions}>
            <Button disabled={!hydrated} onClick={() => setClicks((value) => value + 1)}>
              Primary action
            </Button>
            <Button disabled={!hydrated} variant="secondary" onClick={() => setClicks(0)}>
              Reset count
            </Button>
            <Button disabled>Unavailable action</Button>
            <Button pending pendingLabel="Sending…">
              Send
            </Button>
          </div>
          <output aria-live="polite">Action count: {clicks}</output>
          <div>
            <ButtonLink to="/" variant="secondary">
              Visit home
            </ButtonLink>
          </div>
        </section>
        <section className={styles.section} aria-labelledby="fields-title">
          <h2 id="fields-title">Form fields</h2>
          <form className={styles.form} onSubmit={validateExample} noValidate>
            <TextField
              id="preview-name"
              label="Full name"
              name="name"
              autoComplete="name"
              value={name}
              onChange={setName}
              hint="Use sample text in this preview."
              error={error}
              required
              disabled={!hydrated}
            />
            <SelectField
              label="Preferred contact"
              value={method}
              onChange={setMethod}
              options={CONTACT_METHODS}
              disabled={!hydrated}
            />
            <Textarea
              label="Message"
              value={note}
              onChange={setNote}
              hint="Optional sample message."
              maxLength={300}
              disabled={!hydrated}
            />
            <Checkbox
              label="I understand this is a local example"
              checked={checked}
              onChange={setChecked}
              disabled={!hydrated}
            />
            <TextField
              label="Disabled field"
              value="Read-only example"
              onChange={setName}
              disabled
            />
            <div className={styles.actions}>
              <Button type="submit" disabled={!hydrated}>
                Validate example
              </Button>
              <Button
                variant="secondary"
                disabled={!hydrated}
                onClick={() => {
                  setName("");
                  setError("");
                  setResult("");
                }}
              >
                Clear name
              </Button>
            </div>
            <output aria-live="polite">{result}</output>
          </form>
        </section>
      </div>
    </Page>
  );
};

export default ComponentPreview;
