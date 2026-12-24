import React from "react";

import type { EnabledInquiryForm } from "@orimetrics/sdk";

import Button from "@shared/ui/Button/Button";

interface TurnstileProps {
  config: EnabledInquiryForm["turnstile"];
  onToken: (value: string) => void;
}

interface Widget {
  render: (element: HTMLElement, options: Record<string, unknown>) => string | undefined;
  remove: (id: string) => void;
}

let loading: Promise<Widget> | undefined;

const loadWidget = () => {
  loading ??= new Promise<Widget>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      window.clearTimeout(timer);
      script.remove();
      loading = undefined;
      reject(new Error("Verification unavailable"));
    };
    const timer = window.setTimeout(fail, 15000);
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.onerror = fail;
    script.onload = () => {
      window.clearTimeout(timer);
      const widget = (window as Window & { turnstile?: Widget }).turnstile;
      if (widget) {
        resolve(widget);
      } else {
        fail();
      }
    };
    document.head.append(script);
  });
  return loading;
};

const Turnstile: React.FC<TurnstileProps> = ({ config, onToken }) => {
  const container = React.useRef<HTMLDivElement>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (failed) {
      return;
    }
    let active = true;
    let remove: (() => void) | undefined;
    const invalidate = () => {
      if (active) {
        active = false;
        onToken("");
        setFailed(true);
      }
    };
    const render = async () => {
      const api = await loadWidget();
      if (!active || !container.current) {
        return;
      }
      const id = api.render(container.current, {
        sitekey: config.siteKey,
        action: config.action,
        size: "compact",
        retry: "never",
        "response-field": false,
        "refresh-expired": "never",
        callback: (token: string) => {
          if (active) {
            onToken(token);
          }
        },
        "expired-callback": invalidate,
        "error-callback": invalidate,
        "timeout-callback": invalidate,
        "unsupported-callback": invalidate,
      });
      if (id === undefined) {
        invalidate();
      } else {
        remove = () => api.remove(id);
      }
    };
    void render().catch(invalidate);
    return () => {
      active = false;
      remove?.();
    };
  }, [config, failed, onToken]);

  return failed ? (
    <div>
      <p role="alert">Verification expired or couldn’t load.</p>
      <Button variant="secondary" onClick={() => setFailed(false)}>
        Retry verification
      </Button>
    </div>
  ) : (
    <div key="widget" ref={container} />
  );
};

export default Turnstile;
