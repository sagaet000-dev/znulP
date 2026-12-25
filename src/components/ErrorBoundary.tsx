import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected application error.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white text-[#534D5B] flex items-center justify-center px-6">
          <div className="max-w-md w-full space-y-5 py-10">
            <div className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              PLUNZ LABS / RECOVERY
            </div>
            <h1 className="font-display text-[26px] font-semibold leading-tight">
              Bir şeyler beklenmedik şekilde durdu.
            </h1>
            <p className="text-[14px] leading-relaxed text-[#534D5B]/70">
              Sayfayı yenileyerek kaldığın yerden devam edebilirsin.
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="inline-flex items-center px-5 py-3 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors cursor-pointer"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
