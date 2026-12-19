import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { pages } from './pages';
import { Globe, X, Plus, Loader } from 'lucide-react';
import { useEffect, useState } from 'react';
import { process } from '/src/utils/hooks/loader/utils';
import { useOptions } from '/src/utils/optionsContext';
import clsx from 'clsx';

const pageIcon = (route) => Object.values(pages).find((page) => page.route === route)?.icon;

const faviconUrl = (url, prType, engine) => {
  try {
    const { protocol, origin } = new URL(process(url, true, prType || 'auto', engine || undefined));
    return protocol === 'https:' || protocol === 'http:' ? `${origin}/favicon.ico` : null;
  } catch {
    return null;
  }
};

// The tab bar is outside the proxy's service worker scope, so the favicon is fetched through the tab's own frame.
const TabIcon = ({ id, url, isLoading, prType, engine, fallback }) => {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    const favicon = faviconUrl(url, prType, engine);
    const win = loaderStore.getState().frameRefs?.current?.[id]?.contentWindow;
    if (isLoading || !favicon || !win) {
      setSrc(null);
      return;
    }
    let cancelled = false;
    win
      .fetch(favicon)
      .then((res) => (res.ok ? res.blob() : Promise.reject(res.status)))
      .then((blob) => {
        if (!cancelled) setSrc(URL.createObjectURL(blob));
      })
      .catch(() => {
        if (!cancelled) setSrc(null);
      });
    return () => {
      cancelled = true;
    };
  }, [id, url, isLoading, prType, engine]);

  useEffect(() => () => src && URL.revokeObjectURL(src), [src]);

  if (!src) return fallback;
  return <img src={src} alt="" draggable={false} className="shrink-0 w-3.5 h-3.5" />;
};

const TabBar = ({ condensed = false }) => {
  const { tabs, addTab, removeTab, setActive, setLastActive } = loaderStore();
  const { options } = useOptions();

  const newTab = () => {
    if (tabs.length < 20) {
      const uuid = crypto.randomUUID();
      addTab({ title: 'New Tab', id: uuid, url: 'tabs://new' });
      setActive(uuid);
    }
  };

  return (
    <div className={clsx('flex flex-col flex-1 min-h-0 px-2.5 pb-2.5', condensed && 'items-center px-2')}>
      <div
        className={clsx(
          'flex items-center h-8 text-xs opacity-60',
          condensed ? 'justify-center' : 'justify-between px-1',
        )}
      >
        {!condensed && <span>Tabs</span>}
        <button
          disabled={tabs.length >= 20}
          className={clsx(
            'group w-6 h-6 flex items-center justify-center rounded-md duration-150',
            options.type != 'light' ? 'hover:bg-white/15' : 'hover:bg-[#a7a7a7]',
            tabs.length >= 20 ? 'cursor-not-allowed opacity-50 hover:bg-transparent' : 'active:scale-90',
          )}
          onClick={newTab}
        >
          <Plus size={15} className="duration-150 group-hover:rotate-90" />
        </button>
      </div>
      <div className={clsx('flex flex-col gap-1 overflow-y-auto min-h-0', condensed && 'items-center')}>
        {tabs.map(({ title, id, active, isLoading, url, route }) => {
          const showGlobe = url === 'tabs://new' || !isLoading;
          const PageIcon = route && pageIcon(route);
          const label = url === 'tabs://new' ? 'New tab' : title;
          return (
            <div
              key={id}
              onClick={() => setActive(id)}
              title={condensed ? label : undefined}
              className={clsx(
                'group flex items-center border cursor-pointer duration-150',
                condensed ? 'justify-center w-8 h-8 rounded-md' : 'gap-2 px-2.5 h-9 rounded-lg',
                !active && 'hover:bg-white/5',
                active && 'shadow-[inset_2px_0_0_0_rgba(255,255,255,0.85)]',
                'active:scale-[0.985]',
              )}
              style={{
                backgroundColor: active ? options.tabColor || '#ffffff14' : '',
                borderColor: active ? options.tabOutline || '#ffffff1f' : 'transparent',
              }}
            >
              {PageIcon ? (
                <PageIcon size={14} className="shrink-0 opacity-70" />
              ) : (
                <TabIcon
                  id={id}
                  url={url}
                  isLoading={isLoading}
                  prType={options.prType}
                  engine={options.engine}
                  fallback={
                    showGlobe ? (
                      <Globe size={14} className="shrink-0 opacity-70" />
                    ) : (
                      <Loader size={14} className="shrink-0 animate-spin" />
                    )
                  }
                />
              )}
              {!condensed && (
                <>
                  <span className="truncate text-[0.8rem] min-w-0 flex-1">{label}</span>
                  <X
                    size={13}
                    className="shrink-0 duration-150 cursor-pointer opacity-0 group-hover:opacity-70 hover:!opacity-100"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (tabs.length > 1) {
                        active && setLastActive(id);
                      } else {
                        newTab();
                      }
                      removeTab(id);
                    }}
                  />
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TabBar;
