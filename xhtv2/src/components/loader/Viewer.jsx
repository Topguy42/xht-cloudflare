import clsx from 'clsx';
import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { useOptions } from '/src/utils/optionsContext';
import { useRef, useEffect } from 'react';
import { Loader } from 'lucide-react';

import NewTab from './NewTab';

const Viewer = ({ conf = {} }) => {
  const tabs = loaderStore((state) => state.tabs);
  const updateUrl = loaderStore((state) => state.updateUrl);
  const updateTitle = loaderStore((state) => state.updateTitle);
  const setLoading = loaderStore((state) => state.setLoading);
  const setFrameRefs = loaderStore((state) => state.setFrameRefs);
  const { iframeUrls, setIframeUrl, showMenu, toggleMenu } = loaderStore();
  const frameRefs = useRef({});
  const loadedUrls = useRef({});
  const clickedLinks = useRef({});
  const prevURL = useRef({});
  const prevTitle = useRef({});
  const { options } = useOptions();
  const updateActiveFrameRef = loaderStore((state) => state.updateActiveFrameRef);
  const activeFrameRef = loaderStore((state) => state.activeFrameRef);
  const enableAlerts = conf.alerts ?? true;

  useEffect(() => {
    setFrameRefs(frameRefs);
    const tabIds = new Set(tabs.map((t) => t.id));
    Object.keys(frameRefs.current).forEach((id) => {
      if (!tabIds.has(id)) delete frameRefs.current[id];
    });
  }, [setFrameRefs, tabs]);

  useEffect(() => {
    tabs.forEach(({ id, url }) => {
      const iframe = frameRefs.current[id];
      if (!iframe || url === 'tabs://new') return;
      const target = new URL(url, location.href).href;
      if (loadedUrls.current[id] === target) return;
      loadedUrls.current[id] = target;
      iframe.src = url;
    });
  }, [tabs]);

  useEffect(() => {
    const listeners = [];
    tabs.forEach((tab) => {
      if (tab.url === 'tabs://new') return;
      const iframe = frameRefs.current[tab.id];
      if (!iframe) return;
      const handleLinkClick = (e) => {
        const href = e.target.closest?.('a[href]')?.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('javascript:')) return;
        clickedLinks.current[tab.id] = true;
      };
      const handleLoad = () => {
        const href = iframe.contentWindow?.location.href;
        if (!href || href === 'about:blank') return;
        try {
          const d = iframe.contentWindow.document;
          if (d.getElementById('errorTrace-wrapper') || d.getElementById('uvHostname')) {
            iframe.contentWindow.location.replace(tab.url);
          }
          if (!enableAlerts) iframe.contentWindow.alert = () => {};
          iframe.contentDocument.addEventListener('click', handleLinkClick, true);
        } catch {}
        if (href !== new URL(tab.url, location.href).href) {
          loadedUrls.current[tab.id] = href;
          updateUrl(tab.id, href, !!clickedLinks.current[tab.id]);
        }
        delete clickedLinks.current[tab.id];
        setLoading(tab.id, false);
      };
      iframe.addEventListener('load', handleLoad);
      listeners.push({ iframe, handleLoad });
      
      //try to remove it again
      if (!enableAlerts) {
        try {
          if (iframe.contentWindow) {
            iframe.contentWindow.alert = () => {};
          }
        } catch {}
      }
    });
    const interval = setInterval(() => {
      tabs.forEach((tab) => {
        if (tab.url === 'tabs://new') return;
        const iframe = frameRefs.current[tab.id];
        if (!iframe) return;
        try {
          const curURL = iframe.contentWindow.location.href;
          const curTTL = iframe.contentWindow.document.title;
          if (curURL === 'about:blank') return;
          const d = iframe.contentWindow?.document;
          if (d?.getElementById('errorTrace-wrapper') || d?.getElementById('uvHostname')) {
            iframe.contentWindow.location.replace(tab.url);
            return;
          }
          if (!enableAlerts && iframe.contentWindow) {
            iframe.contentWindow.alert = () => {};
          }
          // tab cant be loading while URL is being updated
          if (!tab.isLoading && curURL !== prevURL.current[tab.id] && curURL !== tab.url) {
            prevURL.current[tab.id] = curURL;
            setIframeUrl(tab.id, curURL);
          }
          if (curTTL && curTTL !== prevTitle.current[tab.id] && curTTL !== tab.title) {
            prevTitle.current[tab.id] = curTTL;
            updateTitle(tab.id, curTTL);
          }
        } catch (e) {}
      });
    }, 50);
    return () => {
      listeners.forEach(({ iframe, handleLoad }) => {
        iframe.removeEventListener('load', handleLoad);
      });
      clearInterval(interval);
    };
  }, [tabs, setLoading, updateTitle, updateUrl, setIframeUrl, enableAlerts]);

  useEffect(() => {
    const interval = setInterval(() => {
      tabs.forEach((tab) => {
        if (tab.url === 'tabs://new') return;
        const iframe = frameRefs.current[tab.id];
        if (!iframe) return;
        try {
          const currentUrl = iframe.contentWindow.location.href;
          if (currentUrl !== iframeUrls[tab.id]) {
            setIframeUrl(tab.id, currentUrl);
          }
        } catch (e) {}
      });
    }, 500);

    return () => clearInterval(interval);
  }, [tabs, iframeUrls, setIframeUrl]);

  useEffect(() => {
    if (activeFrameRef?.current) {
      try {
        activeFrameRef.current.contentWindow.document.body.style.zoom = conf.zoom;
      } catch (e) {}
    }
  }, [activeFrameRef, conf.zoom]);

  useEffect(() => {
    tabs.forEach((tab) => {
      if (tab.active) {
        const iframeRef = { current: frameRefs.current[tab.id] };
        updateActiveFrameRef(iframeRef);
      }
    });
  }, [tabs]);

  const activeNewTab = tabs.find((tab) => tab.url === 'tabs://new' && tab.active);

  return (
    <div className="relative w-full h-full">
      {tabs.map(({ id, url, active, route }) => {
        if (url === 'tabs://new' || route) return null;
        return (
          <div
            key={id}
            className={clsx(
              'absolute inset-0 w-full h-full',
              active ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none',
            )}
          >
            {active && (
              <div
                className="absolute inset-0 w-full h-full flex items-center justify-center -z-20"
                style={{ backgroundColor: options.tabBarColor || '#080808' }}
              >
                <Loader size={32} className="animate-spin" />
              </div>
            )}
            <iframe
              ref={(el) => (frameRefs.current[id] = el)}
              allowFullScreen
              style={{ display: 'block', width: '100%', height: '100%' }}
              className="absolute inset-0 w-full h-full transition-opacity duration-200"
            />

            {/*transparent overlay for when click on content */}
            {showMenu && (
              <div className="absolute inset-0 w-full h-full z-50" onClick={() => toggleMenu()} />
            )}
          </div>
        );
      })}
      {activeNewTab && (
        <div
          key={activeNewTab.id}
          className={clsx('absolute inset-0 w-full h-full', 'opacity-100 z-10 pointer-events-auto')}
        >
          <NewTab id={activeNewTab.id} updateFn={updateUrl} options={options} />
        </div>
      )}
    </div>
  );
};

export default Viewer;
