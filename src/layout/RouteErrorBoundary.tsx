import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  resetKey: string;
};

type State = {
  failed: boolean;
};

export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("route-error", error, info.componentStack);
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    if (!this.state.failed) {
      return this.props.children;
    }

    return (
      <div className="page">
        <div className="container">
          <div
            className="panel"
            style={{ justifyItems: "start", gap: "1.2rem" }}
            role="alert"
          >
            <p className="eyebrow eyebrow--plain">خطأ غير متوقع</p>
            <h1 style={{ fontSize: "var(--step-5)" }}>
              حصلت مشكلة في تحميل الصفحة.
            </h1>
            <p className="muted">
              جرّب تحديث الصفحة، ولو المشكلة فضلت ارجع للرئيسية وابدأ من هناك.
            </p>
            <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => window.location.reload()}
              >
                تحديث الصفحة
              </button>
              <a className="btn btn--ghost btn--sm" href="/">
                الصفحة الرئيسية
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
