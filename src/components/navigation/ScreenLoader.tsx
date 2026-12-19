import { Component, useEffect, useId, useLayoutEffect, useState, type ReactNode } from 'react';
import { ModalDialog } from '../dialogs/ModalDialog';

// Browsers can cache a failed module fetch for the lifetime of the document.
// Only retry the exact same-origin screen chunk, never an arbitrary error URL.
function failedChunk(error: unknown, name: string) {
  if (!(error instanceof TypeError)) return;
  const failed = error.message.match(/https?:\/\/[^\s"']+/)?.[0];
  // Some engines omit the URL in import errors. Only consider recent scripts.
  const candidates = failed ? [failed] : performance.getEntriesByType('resource')
    .filter(entry => (entry as PerformanceResourceTiming).initiatorType === 'script')
    .map(entry => entry.name).reverse();
  const asset = new RegExp('^/assets/' + name + '-[\\w-]+\\.js$');
  for (const candidate of candidates) {
    if (!candidate.startsWith(location.origin + '/')) continue;
    const url = new URL(candidate);
    if (asset.test(url.pathname) || url.pathname === '/src/screens/' + name + '.tsx' ||
        url.pathname === '/src/components/' + name + '.tsx') return url;
  }
}

interface ScreenLoaderProps<T> {
  label: string;
  onClose?: () => void;
  children: (module: T) => ReactNode;
}

class ContentBoundary extends Component<{ children: ReactNode; label: string; onClose?: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <div role="alert">
      「{this.props.label}」暂时无法显示。收听结束后可刷新页面重试。
      {this.props.onClose && <button type="button" onClick={this.props.onClose}>关闭</button>}
    </div>;
  }
}

function createScreenLoader<T>(name: string, importer: () => Promise<T>) {
  let ready: T | undefined;
  let pending: Promise<T> | undefined;
  let retryUrl: URL | undefined;
  let attempt = 0;

  function load() {
    if (pending) return pending;
    if (retryUrl) retryUrl.searchParams.set('retry', String(++attempt));
    const request: Promise<T> = retryUrl ? import(/* @vite-ignore */ retryUrl.href) : importer();
    pending = request.then(module => {
      ready = module;
      return module;
    }, error => {
      pending = undefined;
      retryUrl ??= failedChunk(error, name);
      throw error;
    });
    return pending;
  }

  return function ScreenLoader({ label, onClose, children }: ScreenLoaderProps<T>) {
    const [module, setModule] = useState(() => ready);
    const [failed, setFailed] = useState(false);
    const [retry, setRetry] = useState(0);
    const title = useId();
    const modal = !!onClose;

    useLayoutEffect(() => {
      if (!modal) return;
      const invoker = document.activeElement;
      return () => {
        // Wait until the native dialog no longer makes its opener inert.
        queueMicrotask(() => {
          if (document.activeElement === document.body && invoker instanceof HTMLElement &&
              invoker.isConnected) invoker.focus();
        });
      };
    }, [modal]);

    useEffect(() => {
      if (module) return;
      let active = true;
      load().then(
        result => { if (active) setModule(() => result); },
        () => { if (active) setFailed(true); },
      );
      return () => { active = false; };
    }, [module, retry]);

    if (module) return <ContentBoundary label={label} onClose={onClose}>{children(module)}</ContentBoundary>;

    const notice = (
      <section style={{ padding: '32px 20px', textAlign: 'center' }}>
        <p id={title} role={failed ? 'alert' : 'status'}>
          {failed ? `「${label}」加载失败，请检查网络后重试。` : `正在加载「${label}」…`}
        </p>
        <div style={{ display: 'flex', gap: 12, maxWidth: 300, margin: '16px auto 0' }}>
          {onClose && <button type="button" className="cleared-btn" onClick={onClose}>取消</button>}
          {failed && (
            <button type="button" className="cleared-btn primary" onClick={() => {
              setFailed(false);
              setRetry(value => value + 1);
            }}>重试</button>
          )}
        </div>
      </section>
    );
    return onClose ? (
      <ModalDialog open className="detail-sheet" labelledBy={title} onClose={onClose}>
        {notice}
      </ModalDialog>
    ) : notice;
  };
}

export const ExploreLoader = createScreenLoader('ExploreScreen', () => import('../../screens/ExploreScreen'));
export const ProfileLoader = createScreenLoader('ProfileScreen', () => import('../../screens/ProfileScreen'));
export const PlaylistLoader = createScreenLoader('PlaylistEditorModal', () => import('../dialogs/PlaylistEditorModal'));
